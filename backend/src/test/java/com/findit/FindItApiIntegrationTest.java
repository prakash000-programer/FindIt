package com.findit;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import java.util.Map;

@SpringBootTest
@AutoConfigureMockMvc
class FindItApiIntegrationTest {
    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void userCanReportItemSubmitClaimAndAdminCanApproveIt() throws Exception {
        mvc.perform(get("/api/claims/my")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/items")).andExpect(status().isUnauthorized());
        mvc.perform(options("/api/auth/register")
                        .header("Origin", "http://localhost:3001")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "content-type,authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3001"));
        String ownerToken = register("Campus Owner", "owner@example.com");
        String claimantToken = register("Item Claimant", "claimant@example.com");

        mvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isForbidden());

        MvcResult createdItem = mvc.perform(post("/api/items")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Found wallet","description":"Black leather wallet","category":"Accessories",
                                 "location":"Library","reportType":"FOUND","eventDate":"2026-12-20"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reporterId").isNumber())
                .andReturn();
        long itemId = objectMapper.readTree(createdItem.getResponse().getContentAsString()).get("id").asLong();

        long ownerLostItemId = createLostItem(ownerToken);
        long claimantLostItemId = createLostItem(claimantToken);

        mvc.perform(post("/api/claims")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"itemId":%d,"lostItemId":%d,"ownershipDescription":"Mine","privateDetails":"My details"}
                                """.formatted(itemId, ownerLostItemId)))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/claims")
                        .header("Authorization", "Bearer " + claimantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"itemId":%d,"lostItemId":%d,"ownershipDescription":"Not mine","privateDetails":"Other owner"}
                                """.formatted(itemId, ownerLostItemId)))
                .andExpect(status().isForbidden());

        String claimJson = """
                {"itemId":%d,"lostItemId":%d,"ownershipDescription":"It is my wallet.","privateDetails":"Has a blue stitch inside."}
                """.formatted(itemId, claimantLostItemId);
        MvcResult claimResult = mvc.perform(post("/api/claims")
                        .header("Authorization", "Bearer " + claimantToken)
                        .contentType(MediaType.APPLICATION_JSON).content(claimJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.privateDetails").value("Has a blue stitch inside."))
                .andExpect(jsonPath("$.lostItemId").value(claimantLostItemId))
                .andExpect(jsonPath("$.lostItemTitle").value("Lost phone"))
                .andReturn();
        long claimId = objectMapper.readTree(claimResult.getResponse().getContentAsString()).get("id").asLong();

        mvc.perform(post("/api/claims")
                        .header("Authorization", "Bearer " + claimantToken)
                        .contentType(MediaType.APPLICATION_JSON).content(claimJson))
                .andExpect(status().isConflict());

        mvc.perform(get("/api/items").param("mine", "true").header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("ACTIVE"));
        mvc.perform(get("/api/items/{id}", itemId).header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
        mvc.perform(get("/api/items/{id}", claimantLostItemId).header("Authorization", "Bearer " + claimantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));

        mvc.perform(put("/api/admin/claims/{id}/approve", claimId)
                        .header("Authorization", "Bearer " + loginAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
        mvc.perform(get("/api/admin/claims").header("Authorization", "Bearer " + loginAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].reporterName").value("Campus Owner"))
                .andExpect(jsonPath("$[0].lostItemId").value(claimantLostItemId))
                .andExpect(jsonPath("$[0].lostReporterName").value("Item Claimant"));

        mvc.perform(get("/api/items/{id}", itemId).header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RETURNED"));
        mvc.perform(get("/api/items/{id}", claimantLostItemId).header("Authorization", "Bearer " + claimantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RETURNED"));

        mvc.perform(delete("/api/items/{id}", itemId).header("Authorization", "Bearer " + loginAdmin()))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/items/{id}", itemId).header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REMOVED"));

        MvcResult rejectedItemResult = mvc.perform(post("/api/items")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Found notebook","description":"Green notebook","category":"Books",
                                 "location":"Hall","reportType":"FOUND","eventDate":"2026-12-21"}
                                """))
                .andExpect(status().isCreated()).andReturn();
        long rejectedItemId = objectMapper.readTree(rejectedItemResult.getResponse().getContentAsString()).get("id").asLong();
        long secondClaimantLostItemId = createLostItem(claimantToken);
        MvcResult rejectedClaimResult = mvc.perform(post("/api/claims")
                        .header("Authorization", "Bearer " + claimantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"itemId":%d,"lostItemId":%d,"ownershipDescription":"My notebook","privateDetails":"Green sticker"}
                                """.formatted(rejectedItemId, secondClaimantLostItemId)))
                .andExpect(status().isCreated()).andReturn();
        long rejectedClaimId = objectMapper.readTree(rejectedClaimResult.getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(put("/api/admin/claims/{id}/reject", rejectedClaimId)
                        .header("Authorization", "Bearer " + loginAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJECTED"));
        mvc.perform(get("/api/items/{id}", rejectedItemId).header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
        mvc.perform(get("/api/items/{id}", secondClaimantLostItemId).header("Authorization", "Bearer " + claimantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));

        MvcResult clearFoundResult = mvc.perform(post("/api/items")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Found keys","description":"Set of keys","category":"Accessories",
                                 "location":"Cafeteria","reportType":"FOUND","eventDate":"2026-12-22"}
                                """))
                .andExpect(status().isCreated()).andReturn();
        long clearFoundItemId = objectMapper.readTree(clearFoundResult.getResponse().getContentAsString()).get("id").asLong();
        long clearLostItemId = createLostItem(claimantToken);
        MvcResult clearClaimResult = mvc.perform(post("/api/claims")
                        .header("Authorization", "Bearer " + claimantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"itemId":%d,"lostItemId":%d,"ownershipDescription":"My keys","privateDetails":"Red key tag"}
                                """.formatted(clearFoundItemId, clearLostItemId)))
                .andExpect(status().isCreated()).andReturn();
        long clearClaimId = objectMapper.readTree(clearClaimResult.getResponse().getContentAsString()).get("id").asLong();

        mvc.perform(delete("/api/admin/claims/pending").header("Authorization", "Bearer " + loginAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clearedClaims").value(1))
                .andExpect(jsonPath("$.removedLostReports").value(1));
        mvc.perform(get("/api/claims/{id}", clearClaimId).header("Authorization", "Bearer " + claimantToken))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/items/{id}", clearLostItemId).header("Authorization", "Bearer " + claimantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REMOVED"));
        mvc.perform(get("/api/items/{id}", clearFoundItemId).header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
        mvc.perform(delete("/api/admin/claims/pending").header("Authorization", "Bearer " + loginAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clearedClaims").value(0))
                .andExpect(jsonPath("$.removedLostReports").value(0));
    }

    private long createLostItem(String token) throws Exception {
        MvcResult result = mvc.perform(post("/api/items")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Lost phone","description":"Blue phone with case","category":"Electronics",
                                 "location":"Lecture hall","reportType":"LOST","eventDate":"2026-12-19"}
                                """))
                .andExpect(status().isCreated()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }

    private String register(String name, String email) throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", name, "email", email, "password", "secure-password", "role", "ADMIN"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("USER"))
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private String loginAdmin() throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@findit.edu","password":"findit-admin-local"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode response = objectMapper.readTree(result.getResponse().getContentAsString());
        return response.get("token").asText();
    }
}
