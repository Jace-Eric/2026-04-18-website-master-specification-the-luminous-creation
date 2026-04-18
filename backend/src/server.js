import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { body, validationResult } from "express-validator";
import jwt from "jsonwebtoken";
import multer from "multer";
import mysql from "mysql2/promise";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, "..", "..");

dotenv.config({ path: path.join(workspaceRoot, ".env") });

const config = {
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  dbHost: process.env.DB_HOST || "localhost",
  dbPort: Number(process.env.DB_PORT || 3306),
  dbUser: process.env.DB_USER || "root",
  dbPassword: process.env.DB_PASSWORD || "Eric@2026",
  dbName:
    (process.env.DB_NAME || "luminous_creation_house").replace(/[^\w]/g, "") ||
    "luminous_creation_house",
  adminEmail:
    process.env.ADMIN_EMAIL || "admin@luminouscreationhouse.com",
  adminPassword: process.env.ADMIN_PASSWORD || "Admin@2026",
  jwtSecret:
    process.env.JWT_SECRET || "replace-with-a-long-random-secret",
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === "true",
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  smtpFrom:
    process.env.SMTP_FROM || "admin@luminouscreationhouse.com"
};

const visaRules = {
  Canada: { requiresYellowFever: false },
  "United Kingdom": { requiresYellowFever: false },
  "United Arab Emirates": { requiresYellowFever: false },
  "South Africa": { requiresYellowFever: true },
  Brazil: { requiresYellowFever: true },
  Australia: { requiresYellowFever: false }
};

const uploadDirectory = path.join(workspaceRoot, "backend", "uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });

const fallbackStore = {
  inquiries: []
};

let dbPool = null;
let transporter = null;

const app = express();

app.use(
  cors({
    origin: config.clientOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(uploadDirectory));
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  next();
});

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory);
  },
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname);
    callback(
      null,
      `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${extension}`
    );
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (_req, file, callback) => {
    const allowedMimeTypes = new Set([
      "application/pdf",
      "image/jpeg",
      "image/png"
    ]);

    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(new Error("Only PDF, JPG, and PNG uploads are allowed."));
      return;
    }

    callback(null, true);
  }
});

const visaUpload = upload.fields([
  { name: "passportBioPage", maxCount: 1 },
  { name: "passportPhoto", maxCount: 1 },
  { name: "yellowFeverCertificate", maxCount: 1 },
  { name: "supportingDocuments", maxCount: 5 }
]);

function toBoolean(value) {
  return value === true || value === "true" || value === "on" || value === "1";
}

function validateRequest(validations) {
  return async (req, res, next) => {
    await Promise.all(validations.map((validation) => validation.run(req)));
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        message: errors.array()[0].msg
      });
      return;
    }
    next();
  };
}

function createReference(prefix) {
  const dateSegment = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomSegment = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `LCH-${prefix}-${dateSegment}-${randomSegment}`;
}

function getTransporter() {
  if (transporter) {
    return transporter;
  }

  if (config.smtpHost && config.smtpUser && config.smtpPass) {
    transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpSecure,
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass
      }
    });
    return transporter;
  }

  transporter = nodemailer.createTransport({
    jsonTransport: true
  });
  return transporter;
}

async function sendConfirmationEmail({ email, fullName, referenceNumber, serviceLabel }) {
  const mailer = getTransporter();
  const response = await mailer.sendMail({
    from: config.smtpFrom,
    to: email,
    subject: `${serviceLabel} inquiry received - ${referenceNumber}`,
    text: [
      `Hello ${fullName},`,
      "",
      `We have received your ${serviceLabel.toLowerCase()} inquiry.`,
      `Reference number: ${referenceNumber}`,
      "",
      "Our team will review your request and follow up shortly.",
      "",
      "The Luminous Creation House"
    ].join("\n")
  });

  return {
    status: config.smtpHost ? "sent" : "simulated",
    transportResponse: response.messageId || "preview-generated"
  };
}

async function initializeDatabase() {
  try {
    const bootstrapConnection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUser,
      password: config.dbPassword,
      multipleStatements: true
    });

    await bootstrapConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConnection.end();

    dbPool = mysql.createPool({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUser,
      password: config.dbPassword,
      database: config.dbName,
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: false,
      multipleStatements: true
    });
    const schemaPath = path.join(workspaceRoot, "database", "schema.sql");
    const schemaSql = fs
      .readFileSync(schemaPath, "utf8")
      .replace(/luminous_creation_house/g, config.dbName);

    await dbPool.query(schemaSql);
    console.log("MySQL connection established and schema verified.");
  } catch (error) {
    dbPool = null;
    console.warn("MySQL unavailable. Falling back to in-memory storage.");
    console.warn(error.message);
  }
}

async function updateConfirmationStatus(referenceNumber, status) {
  if (!dbPool) {
    const inquiry = fallbackStore.inquiries.find(
      (item) => item.referenceNumber === referenceNumber
    );
    if (inquiry) {
      inquiry.confirmationStatus = status;
    }
    return;
  }

  await dbPool.execute(
    "UPDATE inquiries SET confirmation_status = ? WHERE reference_number = ?",
    [status, referenceNumber]
  );
}

function normalizeFiles(files = {}) {
  const groups = Object.entries(files);
  return groups.flatMap(([fieldName, uploadedFiles]) =>
    uploadedFiles.map((file) => ({
      fieldName,
      originalName: file.originalname,
      storedName: file.filename,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      relativePath: path
        .join("backend", "uploads", file.filename)
        .replace(/\\/g, "/")
    }))
  );
}

async function storeInquiry({
  referenceNumber,
  inquiryType,
  department,
  fullName,
  email,
  phone,
  subject,
  destinationCountry,
  tripPurpose,
  payload,
  files
}) {
  const confirmationStatus = "pending";

  if (!dbPool) {
    fallbackStore.inquiries.unshift({
      referenceNumber,
      inquiryType,
      department,
      fullName,
      email,
      phone,
      subject,
      destinationCountry,
      tripPurpose,
      payload,
      files,
      confirmationStatus,
      createdAt: new Date().toISOString()
    });
    return;
  }

  const [result] = await dbPool.execute(
    `INSERT INTO inquiries
      (reference_number, inquiry_type, department, full_name, email, phone, subject, destination_country, trip_purpose, payload, confirmation_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      referenceNumber,
      inquiryType,
      department,
      fullName,
      email,
      phone,
      subject,
      destinationCountry,
      tripPurpose,
      JSON.stringify(payload),
      confirmationStatus
    ]
  );

  for (const file of files) {
    await dbPool.execute(
      `INSERT INTO uploaded_documents
        (inquiry_id, field_name, original_name, stored_name, mime_type, size_bytes, relative_path)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        result.insertId,
        file.fieldName,
        file.originalName,
        file.storedName,
        file.mimeType,
        file.sizeBytes,
        file.relativePath
      ]
    );
  }
}

async function buildDashboard() {
  if (!dbPool) {
    const summary = [
      { label: "Total inquiries", value: fallbackStore.inquiries.length },
      {
        label: "Creative leads",
        value: fallbackStore.inquiries.filter((item) => item.department === "creative")
          .length
      },
      {
        label: "Travel leads",
        value: fallbackStore.inquiries.filter((item) => item.department === "travel")
          .length
      },
      {
        label: "Email status",
        value: fallbackStore.inquiries.filter((item) => item.confirmationStatus === "sent")
          .length
      }
    ];

    return {
      summary,
      inquiries: fallbackStore.inquiries.slice(0, 12)
    };
  }

  const [counts] = await dbPool.query(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN department = 'creative' THEN 1 ELSE 0 END) AS creative,
      SUM(CASE WHEN department = 'travel' THEN 1 ELSE 0 END) AS travel,
      SUM(CASE WHEN confirmation_status = 'sent' THEN 1 ELSE 0 END) AS sent
    FROM inquiries
  `);

  const [rows] = await dbPool.query(`
    SELECT
      reference_number AS referenceNumber,
      inquiry_type AS inquiryType,
      department,
      full_name AS fullName,
      email,
      confirmation_status AS confirmationStatus,
      created_at AS createdAt
    FROM inquiries
    ORDER BY created_at DESC
    LIMIT 12
  `);

  return {
    summary: [
      { label: "Total inquiries", value: counts[0].total || 0 },
      { label: "Creative leads", value: counts[0].creative || 0 },
      { label: "Travel leads", value: counts[0].travel || 0 },
      { label: "Emails sent", value: counts[0].sent || 0 }
    ],
    inquiries: rows
  };
}

async function verifyAdminCredentials(email, password) {
  if (email !== config.adminEmail) {
    return false;
  }

  if (config.adminPassword.startsWith("$2")) {
    return bcrypt.compare(password, config.adminPassword);
  }

  return password === config.adminPassword;
}

function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) {
    res.status(401).json({ message: "Missing authorization token." });
    return;
  }

  try {
    req.admin = jwt.verify(token, config.jwtSecret);
    next();
  } catch (_error) {
    res.status(401).json({ message: "Session expired. Please sign in again." });
  }
}

const sharedInquiryValidation = [
  body("fullName").trim().isLength({ min: 3 }).withMessage("Full name is required."),
  body("email").isEmail().withMessage("A valid email address is required."),
  body("phone").trim().isLength({ min: 7 }).withMessage("A phone number is required."),
  body("privacyAccepted")
    .custom((value) => toBoolean(value))
    .withMessage("You must agree to the privacy policy.")
];

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    dbConnected: Boolean(dbPool)
  });
});

app.post(
  "/api/auth/login",
  validateRequest([
    body("email").isEmail().withMessage("A valid email address is required."),
    body("password").isLength({ min: 8 }).withMessage("Password is required.")
  ]),
  async (req, res) => {
    const { email, password } = req.body;
    const valid = await verifyAdminCredentials(email, password);

    if (!valid) {
      res.status(401).json({ message: "Invalid admin credentials." });
      return;
    }

    const token = jwt.sign(
      {
        email,
        role: "admin"
      },
      config.jwtSecret,
      { expiresIn: "12h" }
    );

    res.json({ token });
  }
);

app.get("/api/admin/dashboard", requireAdmin, async (_req, res) => {
  const dashboard = await buildDashboard();
  res.json(dashboard);
});

app.post(
  "/api/inquiries/contact",
  validateRequest([
    ...sharedInquiryValidation,
    body("requestType")
      .isIn(["creative", "travel"])
      .withMessage("Choose Creative Solution or Travel."),
    body("message").trim().isLength({ min: 10 }).withMessage("Message is too short.")
  ]),
  async (req, res) => {
    const referenceNumber = createReference("CONTACT");
    await storeInquiry({
      referenceNumber,
      inquiryType: "contact",
      department: req.body.requestType,
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      subject: "Unified contact inquiry",
      destinationCountry: null,
      tripPurpose: null,
      payload: req.body,
      files: []
    });

    await updateConfirmationStatus(referenceNumber, "pending");

    try {
      const mailResult = await sendConfirmationEmail({
        email: req.body.email,
        fullName: req.body.fullName,
        referenceNumber,
        serviceLabel: "Contact"
      });
      await updateConfirmationStatus(referenceNumber, mailResult.status);
    } catch (_error) {
      await updateConfirmationStatus(referenceNumber, "failed");
    }

    res.status(201).json({ referenceNumber });
  }
);

app.post(
  "/api/inquiries/creative",
  validateRequest([
    ...sharedInquiryValidation,
    body("serviceInterest")
      .trim()
      .isLength({ min: 3 })
      .withMessage("Creative focus is required."),
    body("message").trim().isLength({ min: 10 }).withMessage("Project brief is too short.")
  ]),
  async (req, res) => {
    const referenceNumber = createReference("CREATIVE");
    await storeInquiry({
      referenceNumber,
      inquiryType: "creative",
      department: "creative",
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      subject: req.body.serviceInterest,
      destinationCountry: null,
      tripPurpose: null,
      payload: req.body,
      files: []
    });

    try {
      const mailResult = await sendConfirmationEmail({
        email: req.body.email,
        fullName: req.body.fullName,
        referenceNumber,
        serviceLabel: "Creative"
      });
      await updateConfirmationStatus(referenceNumber, mailResult.status);
    } catch (_error) {
      await updateConfirmationStatus(referenceNumber, "failed");
    }

    res.status(201).json({ referenceNumber });
  }
);

app.post(
  "/api/travel/flight",
  validateRequest([
    ...sharedInquiryValidation,
    body("departureCity").trim().isLength({ min: 2 }).withMessage("Departure city is required."),
    body("destinationCity").trim().isLength({ min: 2 }).withMessage("Destination city is required."),
    body("departureDate").isISO8601().withMessage("Departure date is required."),
    body("returnDate")
      .optional({ values: "falsy" })
      .isISO8601()
      .withMessage("Return date must be valid."),
    body("adults").isInt({ min: 1 }).withMessage("At least one adult is required."),
    body("children").optional({ values: "falsy" }).isInt({ min: 0 }),
    body("infants").optional({ values: "falsy" }).isInt({ min: 0 })
  ]),
  async (req, res) => {
    if (req.body.returnDate && req.body.returnDate < req.body.departureDate) {
      res.status(400).json({ message: "Return date must be after departure date." });
      return;
    }

    const referenceNumber = createReference("FLIGHT");
    await storeInquiry({
      referenceNumber,
      inquiryType: "flight",
      department: "travel",
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      subject: `${req.body.departureCity} to ${req.body.destinationCity}`,
      destinationCountry: req.body.destinationCity,
      tripPurpose: "Flight booking",
      payload: req.body,
      files: []
    });

    try {
      const mailResult = await sendConfirmationEmail({
        email: req.body.email,
        fullName: req.body.fullName,
        referenceNumber,
        serviceLabel: "Flight"
      });
      await updateConfirmationStatus(referenceNumber, mailResult.status);
    } catch (_error) {
      await updateConfirmationStatus(referenceNumber, "failed");
    }

    res.status(201).json({ referenceNumber });
  }
);

app.post(
  "/api/travel/accommodation",
  validateRequest([
    ...sharedInquiryValidation,
    body("destinationCity").trim().isLength({ min: 2 }).withMessage("Destination city is required."),
    body("checkInDate").isISO8601().withMessage("Check-in date is required."),
    body("checkOutDate").isISO8601().withMessage("Check-out date is required."),
    body("roomCount").isInt({ min: 1 }).withMessage("At least one room is required.")
  ]),
  async (req, res) => {
    if (req.body.checkOutDate <= req.body.checkInDate) {
      res.status(400).json({ message: "Check-out date must be after check-in date." });
      return;
    }

    const referenceNumber = createReference("STAY");
    await storeInquiry({
      referenceNumber,
      inquiryType: "accommodation",
      department: "travel",
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      subject: `Stay in ${req.body.destinationCity}`,
      destinationCountry: req.body.destinationCity,
      tripPurpose: "Accommodation",
      payload: req.body,
      files: []
    });

    try {
      const mailResult = await sendConfirmationEmail({
        email: req.body.email,
        fullName: req.body.fullName,
        referenceNumber,
        serviceLabel: "Accommodation"
      });
      await updateConfirmationStatus(referenceNumber, mailResult.status);
    } catch (_error) {
      await updateConfirmationStatus(referenceNumber, "failed");
    }

    res.status(201).json({ referenceNumber });
  }
);

app.post(
  "/api/travel/visa",
  (req, res, next) => {
    visaUpload(req, res, (error) => {
      if (error) {
        res.status(400).json({ message: error.message });
        return;
      }
      next();
    });
  },
  validateRequest([
    ...sharedInquiryValidation,
    body("nationality")
      .trim()
      .isLength({ min: 2 })
      .withMessage("Nationality is required."),
    body("fatherName")
      .trim()
      .isLength({ min: 2 })
      .withMessage("Father's name is required."),
    body("motherName")
      .trim()
      .isLength({ min: 2 })
      .withMessage("Mother's name is required."),
    body("destinationCountry")
      .custom((value) => Boolean(visaRules[value]))
      .withMessage("Please choose a supported destination country."),
    body("tripPurpose")
      .isIn(["Tourist", "Business", "Study", "Family Visit"])
      .withMessage("Trip purpose is required."),
    body("passportNumber")
      .trim()
      .isLength({ min: 6 })
      .withMessage("Passport number is required."),
    body("passportIssuingCountry")
      .trim()
      .isLength({ min: 2 })
      .withMessage("Issuing country is required."),
    body("passportIssueDate").isISO8601().withMessage("Passport issue date is required."),
    body("passportExpiryDate").isISO8601().withMessage("Passport expiry date is required."),
    body("previousTravelHistory")
      .trim()
      .isLength({ min: 5 })
      .withMessage("Travel history is required.")
  ]),
  async (req, res) => {
    const issueDate = new Date(req.body.passportIssueDate);
    const expiryDate = new Date(req.body.passportExpiryDate);
    const minimumExpiry = new Date();
    minimumExpiry.setMonth(minimumExpiry.getMonth() + 6);

    if (issueDate > new Date()) {
      res.status(400).json({ message: "Passport issue date cannot be in the future." });
      return;
    }

    if (expiryDate < minimumExpiry) {
      res.status(400).json({
        message: "Passport expiry must be at least 6 months from today."
      });
      return;
    }

    if (!req.files?.passportBioPage?.length || !req.files?.passportPhoto?.length) {
      res.status(400).json({
        message: "Passport bio-page and passport photo are required."
      });
      return;
    }

    if (
      visaRules[req.body.destinationCountry]?.requiresYellowFever &&
      !req.files?.yellowFeverCertificate?.length
    ) {
      res.status(400).json({
        message: "Yellow fever certificate is required for this destination."
      });
      return;
    }

    const referenceNumber = createReference("VISA");
    const files = normalizeFiles(req.files);

    await storeInquiry({
      referenceNumber,
      inquiryType: "visa",
      department: "travel",
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      subject: `Visa support for ${req.body.destinationCountry}`,
      destinationCountry: req.body.destinationCountry,
      tripPurpose: req.body.tripPurpose,
      payload: req.body,
      files
    });

    try {
      const mailResult = await sendConfirmationEmail({
        email: req.body.email,
        fullName: req.body.fullName,
        referenceNumber,
        serviceLabel: "Visa"
      });
      await updateConfirmationStatus(referenceNumber, mailResult.status);
    } catch (_error) {
      await updateConfirmationStatus(referenceNumber, "failed");
    }

    res.status(201).json({ referenceNumber });
  }
);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: "Something went wrong while processing the request."
  });
});

initializeDatabase().then(() => {
  app.listen(config.port, () => {
    console.log(`Luminous backend listening on http://localhost:${config.port}`);
  });
});
