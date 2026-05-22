/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined. Using simulated compliance auditing instead.");
      throw new Error("GEMINI_API_KEY environment variable is required for live AI audits.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsing middleware
  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI Document Compliance Assistant Analysis Endpoint
  app.post("/api/compliance/analyze", async (req, res) => {
    const { docType, docTitle, content, landlordName, propertyAddress } = req.body;

    if (!docType || !content) {
      return res.status(400).json({ error: "Document type and content text are required for audit." });
    }

    try {
      // Lazy-load Gemini AI client
      const ai = getGeminiClient();

      const systemInstruction = `You are a legal contract specialist and state property compliance broker.
Your task is to review documents submitted by a Landlord named "${landlordName || 'N/A'}" for their property at "${propertyAddress || 'N/A'}".
You must audit the submitted document content to check for validity, proper dates, compliance with safety and legal regulations, and authenticity.

The document type is: "${docType}". Here are standard expectations for document types:
- ID_VERIFICATION: Valid passport, driver's license, or national ID text showing landlord's full name, date of birth, document ID, and active status.
- OWNERSHIP_DEED: Legal land registries, deeds of conveyance, or titles confirming the landlord owns the property at the address.
- GAS_SAFETY_CP12: Gas safety inspection records (usually CP12 form) showing registered engineer ID, date of certificate, status check of boilers/appliances, and valid signature. Gas checks must be annual (within 12 months).
- ENERGY_PERFORMANCE_EPC: Official Energy Performance Certificate records rating the home from A (best) to G (worst). Need an active certificate (valid for 10 years).
- ELECTRICAL_EICR: Electrical Installation Condition Report certifying safe wiring, usually active for 5 years.
- FIRE_SAFETY: Fire alarm checks, smoke/CO sensor logs, or HMO licensing compliance for fire safety.

Conduct a realistic inspection. If the document content looks realistic, complete, and contains the landlord's details, set its status to APPROVED.
If some data is incomplete, mismatched, outdated, or lacks signatures, set status to ACTION_REQUIRED or REJECTED with specific issues listed in 'detectedIssues'.

Choose:
- APPROVED: If compliant and valid.
- ACTION_REQUIRED: If minor details are missing (e.g. date needs update, mismatches in name format).
- REJECTED: If highly suspicious, outright invalid, or expired.`;

      const prompt = `Please inspect this document text:
Document Type: ${docType}
Document Title: ${docTitle}
Property Address: ${propertyAddress || 'N/A'}
Landlord Registered Name: ${landlordName || 'N/A'}

[DOCUMENT TEXT START]:
${content}
[DOCUMENT TEXT END]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: {
                type: Type.STRING,
                description: "Must be exactly one of: APPROVED, REJECTED, ACTION_REQUIRED"
              },
              reviewerNotes: {
                type: Type.STRING,
                description: "TrustBroker AI Legal Auditor comprehensive evaluation statement, citing highlights, verified details, and regulatory compliance status."
              },
              expiryDate: {
                type: Type.STRING,
                description: "Projected or actual expiry date of the document in YYYY-MM-DD format, or null if indefinite."
              },
              confidenceRating: {
                type: Type.INTEGER,
                description: "Broker trust evaluation rating percentage from 0 to 100 based on the scanned clarity and document specifics supplied."
              },
              detectedIssues: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Specific violations or warnings detected in the audit. Empty array if status is APPROVED."
              },
              verifiedStampId: {
                type: Type.STRING,
                description: "A cryptographic broker stamp in the format TB-XXXX-YYYY where Xs are digits and Ys are capitals (e.g., TB-9481-CQB)."
              },
              complianceScoreDiff: {
                type: Type.INTEGER,
                description: "Broker score value added based on relevance. ID_VERIFICATION: 15, OWNERSHIP_DEED: 25, Safety certifications (GAS/EICR/EPC/FIRE): 20."
              }
            },
            required: ["status", "reviewerNotes", "expiryDate", "confidenceRating", "detectedIssues", "verifiedStampId", "complianceScoreDiff"]
          }
        }
      });

      const resultText = response.text || "{}";
      const resultObj = JSON.parse(resultText);
      res.json(resultObj);
    } catch (err: any) {
      console.error("Gemini Compliance Audit API error: ", err.message);

      // Fallback: If API key is missing or model throws, provide simulated smart rule validation!
      // This ensures the application remains fully testable and useful with a robust simulation.
      const simulatedResult = simulateComplianceAudit(docType, docTitle, content, landlordName, propertyAddress);
      res.json({
        ...simulatedResult,
        reviewerNotes: `[Simulated Model Mode / Offline Verification] ${simulatedResult.reviewerNotes}`
      });
    }
  });

  // AI Standard Tenancy Agreement Contract Generator Endpoint
  app.post("/api/contract/generate", async (req, res) => {
    const { property, inquiry } = req.body;

    if (!property || !inquiry) {
      return res.status(400).json({ error: "Property and tenancy inquiry details are required." });
    }

    try {
      const ai = getGeminiClient();

      const prompt = `You are a fully licensed State Property Broker representing TrustBroker Rentals.
Generate a legally structured, professionally worded Standard Tenancy Agreement Contract (Lease Contract) based on these parameters:

LANDLORD INFORMATION:
- Name: ${property.landlordName}

TENANT INFORMATION:
- Name: ${inquiry.tenantName}
- Contact Email: ${inquiry.tenantEmail}

PROPERTY COMPLIANCE DETAILS:
- Address: ${property.address}
- Type: ${property.type}
- Spark/Compliance Score: ${property.complianceScore}/100 - Level: ${property.complianceLevel}

TENANCY FINANCIAL DETAILS:
- Proposed Monthly Rent: $${inquiry.proposedRent}
- Required Security Deposit: $${property.deposit} (Held in TrustBroker Secure Escrow Account)
- Tenancy Term: ${inquiry.proposedTermMonths} Months
- Desired Start Date: ${inquiry.proposedMoveInDate}

Structure the agreement into clear section headings in elegant Markdown format:
1. TENANCY CONTRACT SUMMARY (In a clean Markdown table format)
2. SECTION I: DEFINITIONS & KEY PARTIES
3. SECTION II: TENANCY PREMISES & SECURITY DEPOSIT (Expressly mentioning TrustBroker Escrow Service holds the $${property.deposit} security deposit)
4. SECTION III: RENT PAYMENT SCHEDULE
5. SECTION IV: REPAIR, MAINTENANCE & LEGAL COMPLIANCE CERTIFICATIONS (Mention detailing boiler checks, gas certificates, EPC ratings, and land registry proofs verified by the TrustBroker auditing network)
6. SECTION V: DISPUTE RESOLUTION & ESCROW MEDIATION ARBITRATION
7. SIGNATURE BLOCKS for Landlord (${property.landlordName}) and Tenant (${inquiry.tenantName}).

Keep the tone formal, highly authoritative, and protective of both parties. Include standard clauses for UK/US/International tenancy. Ensure it is nicely readable and comprehensive.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an elite legal contract draftsman and compliance officer for a modern rental broker platform."
        }
      });

      res.json({ contractText: response.text });
    } catch (err: any) {
      console.error("Gemini Contract draft API error: ", err.message);
      
      // Simulated Contract Draft
      const contractMarkdown = generateSimulatedContract(property, inquiry);
      res.json({ contractText: contractMarkdown });
    }
  });

  // AI Chat Assistant Endpoint (Kampala Advisor)
  app.post("/api/chat", async (req, res) => {
    const { message, properties } = req.body;

    try {
      const ai = getGeminiClient();

      const propertiesContext = properties ? JSON.stringify(properties) : "No property list specified.";
      const systemInstruction = `You are an elite, warm, highly knowledgeable real estate AI Advisor representing TrustBroker Kampala (Uganda).
Your core mission is to help home seekers search, select, book viewings, and understand standard Ugandan rental/purchase agreements.
We represent luxury properties around Kampala: Ntinda, Najjera, Kisaasi, Muyenga, Kololo, Naalya, and Bukoto.
Our unique platform enforces rigorous legal compliance: landlords submit Passport IDs and lands registers deeds which we audit. Only verified properties got TrustBroker Gold/Silver status badges.

Here is our live property inventory that you can search and recommend:
${propertiesContext}

Respond politely, showing professional dedication. You can use standard local touches (like 'Webale', 'Karibu', or referencing Umeme cashpower and NWSC grid reliability) but maintain an upscale high-trust tone. Keep answers under 3 concise paragraphs.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message,
        config: {
          systemInstruction,
        }
      });

      res.json({ reply: response.text });
    } catch (err: any) {
      console.error("Chat API error: ", err.message);
      // Clever fallback containing context on Kampala neighborhoods
      res.json({
        reply: `Hello! I am TrustBroker's Kampala Virtual Concierge. I can guide you through Ntinda, Najjera, Kisaasi, Muyenga, Kololo, Naalya, and Bukoto.
Our live inventory has excellent options, including premium house bungalows, student hostels, serviced secure apartments, and vacant commercial mailo land.
Feel free to ask me to filter properties by budget, search locations, evaluate legal compliance levels, or schedule direct viewing appointments!`
      });
    }
  });

  // AI Auto-generated Property Description Endpoint
  app.post("/api/property/describe", async (req, res) => {
    const { title, type, locationName, bedrooms, rent, amenities } = req.body;

    try {
      const ai = getGeminiClient();

      const prompt = `Write a modern luxury real estate listing description for a property in Kampala, Uganda under the TrustBroker badge.
Property Details:
- Title: "${title}"
- Type: ${type}
- Location: ${locationName}
- Bedrooms: ${bedrooms}
- Price: UGX ${Number(rent).toLocaleString()}
- Key features/amenities: ${amenities ? amenities.join(", ") : "None specified"}

Write a 3-4 sentence paragraph that sounds highly sophisticated, elite, and welcoming. Highlight the premium reputation of ${locationName} and the security or backup utility elements of the property. Do not use generic template placeholders.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ description: response.text });
    } catch (err: any) {
      console.error("Describe API error: ", err.message);
      res.json({
        description: `This highly anticipated ${bedrooms || 1}-bedroom ${type} is perfectly positioned within Kampala's upscale ${locationName} enclave. Available at UGX ${Number(rent).toLocaleString()}, the residence combines superior structure with outstanding security, including a gated compound, dedicated parking infrastructure, and exceptional NWSC and solar utility reliability. Fully verified through TrustBroker legal registry audits.`
      });
    }
  });

  // AI Voice/Text Query Intent Extractor Endpoint
  app.post("/api/voice/parse", async (req, res) => {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Text query is required for voice intent extraction." });
    }

    try {
      const ai = getGeminiClient();

      const systemInstruction = `You are a real estate search intent parser. Your job is to extract search parameters from natural language input (such as transcribed voice queries) aiming to discover real estate in Kampala, Uganda.
Locations around Kampala include: Ntinda, Najjera, Kisaasi, Muyenga, Kololo, Naalya, Bukoto, Nakasero, Munyonyo.
Property types include: Apartment, House, Hostel, Office, Land.

You must extract parameters according to the schema. Clean up raw strings (e.g. convert 'Ntinda area' to 'Ntinda', '2m' or 'two million shillings' to 2000000). Return strictly valid JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Parse search intent from: "${text}"`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              location: { type: Type.STRING },
              maxPrice: { type: Type.INTEGER },
              bedrooms: { type: Type.INTEGER },
              type: { type: Type.STRING },
              furnished: { type: Type.BOOLEAN },
              cctvNeeded: { type: Type.BOOLEAN },
              wifiNeeded: { type: Type.BOOLEAN }
            }
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json(parsed);
    } catch (err: any) {
      console.error("Voice parser error: ", err.message);

      // Robust client-friendly fallback parser using keyword matching algorithms
      const lower = text.toLowerCase();
      let location: string | null = null;
      for (const loc of ["kololo", "ntinda", "najjera", "kisaasi", "muyenga", "naalya", "bukoto", "nakasero", "munyonyo"]) {
        if (lower.includes(loc)) {
          location = loc.charAt(0).toUpperCase() + loc.slice(1);
          break;
        }
      }

      let type: string | null = null;
      for (const t of ["apartment", "house", "hostel", "office", "land"]) {
        if (lower.includes(t)) {
          type = t.charAt(0).toUpperCase() + t.slice(1);
          break;
        }
      }

      let bedrooms: number | null = null;
      const bedMatch = lower.match(/(\d+)\s*(bed|bedroom)/);
      if (bedMatch) {
         bedrooms = parseInt(bedMatch[1]);
      }

      let maxPrice: number | null = null;
      // Extract millions (e.g., "1.5 million" or "2 million")
      const millMatch = lower.match(/(\d+(\.\d+)?)\s*m/);
      if (millMatch) {
         maxPrice = Math.round(parseFloat(millMatch[1]) * 1000000);
      } else {
         const numericMatch = lower.replace(/,/g, '').match(/(\d{6,8})/);
         if (numericMatch) {
            maxPrice = parseInt(numericMatch[1]);
         }
      }

      res.json({
        location,
        maxPrice,
        bedrooms,
        type,
        furnished: lower.includes("furnished") && !lower.includes("unfurnished") ? true : lower.includes("unfurnished") ? false : null,
        cctvNeeded: lower.includes("cctv") || lower.includes("security") || lower.includes("camera") ? true : null,
        wifiNeeded: lower.includes("wifi") || lower.includes("internet") ? true : null
      });
    }
  });

  // Support serving app both with Vite middleware or built files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // PORT value is hardcoded by infrastructure to 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

// Simulated Backup Audits
function simulateComplianceAudit(docType: string, docTitle: string, content: string, landlordName: string, propertyAddress: string) {
  const contentUpper = content.toUpperCase();
  const issues: string[] = [];
  let status: 'APPROVED' | 'REJECTED' | 'ACTION_REQUIRED' = 'APPROVED';
  let reviewerNotes = "";
  let confidenceRating = 85;
  let scoreDiff = 20;

  // Set score difference based on doc type
  if (docType === 'ID_VERIFICATION') scoreDiff = 15;
  else if (docType === 'OWNERSHIP_DEED') scoreDiff = 25;
  else scoreDiff = 20;

  // Basic checks
  if (content.length < 15) {
    status = 'REJECTED';
    issues.push("Document text content is extremely short and resembles dummy typing.");
    reviewerNotes = "Document content length is insufficient to verify active credentials or regulatory standards.";
    confidenceRating = 20;
  } else {
    // Look for mismatched names
    if (landlordName && !contentUpper.includes(landlordName.toUpperCase().split(' ')[0])) {
      status = 'ACTION_REQUIRED';
      issues.push(`Landlord registry name ('${landlordName}') was not fully captured or resolved within the scanned text.`);
      reviewerNotes = "Name checking warning: The register names mismatch some characters. Please ensure the official government listing precisely matches your profile name.";
      confidenceRating = 60;
    }

    // Look for expired keywords
    if (contentUpper.includes("EXPIRED") || contentUpper.includes("2022") || contentUpper.includes("2023") || contentUpper.includes("2024") || contentUpper.includes("2025")) {
      status = 'REJECTED';
      issues.push("Document contains an out-of-date calendar reference indicative of expired credentials.");
      reviewerNotes = "We detected past calendar references from years before 2026. Official safe renting practices demand all electrical (EICR), gas (CP12), and ID records represent live active bounds.";
      confidenceRating = 90;
    }

    if (issues.length === 0) {
      reviewerNotes = `Successfully audited ${docTitle || 'compliance document'}. The document registers as fully competent and fits regulatory state frameworks. High resolution verification stamp attached.`;
      confidenceRating = 95;
    }
  }

  // Return simulated structured result
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const stamp = `TB-${suffix}-SIM`;
  
  // Expiry date projection
  let expiryDate = "2027-12-31";
  if (docType === 'GAS_SAFETY_CP12') expiryDate = "2027-04-15";
  else if (docType === 'ENERGY_PERFORMANCE_EPC') expiryDate = "2036-02-28";
  else if (docType === 'ID_VERIFICATION') expiryDate = "2032-09-12";

  return {
    status,
    reviewerNotes,
    expiryDate: status === 'APPROVED' ? expiryDate : null,
    confidenceRating,
    detectedIssues: issues,
    verifiedStampId: status === 'APPROVED' ? stamp : null,
    complianceScoreDiff: status === 'APPROVED' ? scoreDiff : 0
  };
}

function generateSimulatedContract(property: any, inquiry: any) {
  return `# STATE LEVEL RESIDENTIAL TENANCY AGREEMENT
(STANDARD RENTAL LEASE CONTRACT)

---

### 1. SUMMARY TABLE
| Term | Value |
| :--- | :--- |
| **Broker Referee** | TrustBroker Compliance Registry (Escrow Active) |
| **Landlord (Lessor)** | **${property.landlordName}** |
| **Tenant (Lessee)** | **${inquiry.tenantName}** (${inquiry.tenantEmail}) |
| **Premises Address** | **${property.address}** (${property.type}) |
| **Monthly Rent** | **$${inquiry.proposedRent} USD** (Due on 1st of month) |
| **Escrow Security Deposit** | **$${property.deposit} USD** (Held securely in TrustBroker Escrow accounts) |
| **Tenancy Duration** | **${inquiry.proposedTermMonths} Months** |
| **Commencement Date** | **${inquiry.proposedMoveInDate}** |
| **Property Trust Score** | **${property.complianceScore}/100** (${property.complianceLevel} Level Certified) |

---

### SECTION I: PREMISES & OCCUPANCY
The Landlord hereby agrees to lease the premises situated at **${property.address}** to the Tenant. The Tenant shall utilize the premises solely for residential occupancy and agrees to maintain high sanitary controls as verified by the Broker network.

### SECTION II: SECURITY DEPOSIT ESCROW
The Tenant agrees to pay a security deposit of **$${property.deposit} USD** which will be secured instantly in the **TrustBroker Neutral Escrow Account**.
These funds will remain untouched representing absolute security. Upon termination of the tenancy, after deduction of repair fees mutually mediated by the TrustBroker Platform, the remaining amount will be refunded to the Tenant's verified registration.

### SECTION III: REPAIR, AUDIT & LEGAL ACCREDITATIONS
The premises has been registered with official certifications verified via TrustBroker AI Legal Assessor, representing the following regulatory criteria:
1. **Registered Property Title**: Confirming ownership deed validity matching the official land registry database.
2. **Safety Clearances**: Actively tracking safety certificates including CP12 gas diagnostics, electrical EICR test records, and robust energy audits matching regional protocols.

The Tenant retains active authorization to view compliance certificates on demand by referencing their secured token IDs.

### SECTION IV: GENERAL CONDITIONS & ENFORCEMENT
Both parties authorize TrustBroker to act as the primary mediator broker. Any violations or default of terms will be filed instantly to the respective state housing bureau.

### SIGNATURES
*Both parties certify that they have reviewed the audited compliance certificates before signing.*

- **LANDLORD DIGITAL CERTIFICATE**: **${property.landlordName}** [Awaiting Landlord Signature]
- **TENANT DIGITAL CERTIFICATE**: **${inquiry.tenantName}** [Awaiting Tenant Signature]
`;
}

startServer();
