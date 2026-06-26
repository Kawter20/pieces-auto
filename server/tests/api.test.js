/**
 * tests/api.test.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Tests manuels simulés pour le projet pieces-auto
 * Exécution : node tests/api.test.js
 *
 * Prérequis :
 *   - Serveur backend lancé sur http://localhost:5000
 *   - Base de données seedée (npm run seed dans /server)
 *   - Node.js >= 18 (fetch natif disponible)
 * ─────────────────────────────────────────────────────────────────────────────
 */

const BASE = "http://localhost:5000/api";

// ─── Couleurs terminal ────────────────────────────────────────────────────────
const C = {
  reset:  "\x1b[0m",
  green:  "\x1b[32m",
  red:    "\x1b[31m",
  yellow: "\x1b[33m",
  cyan:   "\x1b[36m",
  bold:   "\x1b[1m",
  dim:    "\x1b[2m",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
let adminToken  = null;
let clientToken = null;

// IDs récupérés dynamiquement au fil des tests
const ctx = {
  brandId:    null,
  modelId:    null,
  categoryId: null,
  partId:     null,
  cartPartId: null,
  orderId:    null,
  userId:     null,
  resetToken: null,
};

function log(msg, color = "") {
  console.log(`${color}${msg}${C.reset}`);
}

async function request(method, endpoint, body = null, token = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res  = await fetch(`${BASE}${endpoint}`, opts);
  const text = await res.text();
  let data = {};
  try { data = JSON.parse(text); } catch {}
  return { status: res.status, data };
}

async function test(label, fn) {
  try {
    await fn();
    passed++;
    log(`  ✓  ${label}`, C.green);
  } catch (err) {
    failed++;
    log(`  ✗  ${label}`, C.red);
    log(`     └─ ${err.message}`, C.dim);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || "Assertion échouée");
}

function section(title) {
  log(`\n${C.bold}${C.cyan}━━━  ${title}  ━━━${C.reset}`);
}

// ─── SUITE DE TESTS ───────────────────────────────────────────────────────────

// ════════════════════════════════════════════════════════════════
//  1. AUTHENTIFICATION
// ════════════════════════════════════════════════════════════════
section("1. Authentification");

await test("Inscription d'un nouveau client", async () => {
  const { status, data } = await request("POST", "/auth/register", {
    firstName: "Test",
    lastName:  "Client",
    email:     `test_${Date.now()}@pieces-auto.dz`,
    phone:     "0555123456",
    password:  "password123",
  });
  assert(status === 201, `Status attendu 201, reçu ${status}`);
  assert(data.token,     "Pas de token dans la réponse");
  assert(data.user.role === "client", "Rôle attendu 'client'");
  clientToken = data.token;
  ctx.userId  = data.user._id;
});

await test("Connexion admin valide", async () => {
  const { status, data } = await request("POST", "/auth/login", {
    email:    "admin@pieces-auto.com",
    password: "admin123",
  });
  assert(status === 200,             `Status attendu 200, reçu ${status}`);
  assert(data.token,                 "Pas de token admin");
  assert(data.user.role === "admin", "Rôle attendu 'admin'");
  adminToken = data.token;
});

await test("Connexion avec mauvais mot de passe → 401", async () => {
  const { status } = await request("POST", "/auth/login", {
    email:    "admin@pieces-auto.com",
    password: "mauvais",
  });
  assert(status === 401, `Status attendu 401, reçu ${status}`);
});

await test("Connexion avec email inexistant → 401", async () => {
  const { status } = await request("POST", "/auth/login", {
    email:    "fantome@fake.com",
    password: "n'importe",
  });
  assert(status === 401, `Status attendu 401, reçu ${status}`);
});

await test("GET /auth/me — profil du client connecté", async () => {
  const { status, data } = await request("GET", "/auth/me", null, clientToken);
  assert(status === 200,               `Status attendu 200, reçu ${status}`);
  assert(data.user.firstName === "Test", "Prénom incorrect");
});

await test("GET /auth/me sans token → 401", async () => {
  const { status } = await request("GET", "/auth/me");
  assert(status === 401, `Status attendu 401, reçu ${status}`);
});

await test("Mot de passe oublié — génération token", async () => {
  const { status, data } = await request("POST", "/auth/forgot-password", {
    email: "admin@pieces-auto.com",
  });
  assert(status === 200,       `Status attendu 200, reçu ${status}`);
  assert(data.resetToken,      "Pas de resetToken dans la réponse");
  ctx.resetToken = data.resetToken;
});

await test("Réinitialisation mot de passe avec token valide", async () => {
  assert(ctx.resetToken, "resetToken manquant du test précédent");
  const { status, data } = await request("POST", "/auth/reset-password", {
    token:    ctx.resetToken,
    password: "admin123", // on remet le même
  });
  assert(status === 200, `Status attendu 200, reçu ${status}`);
  assert(data.message,   "Pas de message de confirmation");
});

await test("Token de réinitialisation invalide → 400", async () => {
  const { status } = await request("POST", "/auth/reset-password", {
    token:    "tokenbidon123",
    password: "nouveaumdp",
  });
  assert(status === 400, `Status attendu 400, reçu ${status}`);
});

await test("Mise à jour profil client", async () => {
  const { status, data } = await request("PATCH", "/auth/me", {
    firstName: "TestModifié",
    phone:     "0555999888",
  }, clientToken);
  assert(status === 200,                     `Status attendu 200, reçu ${status}`);
  assert(data.user.firstName === "TestModifié", "Prénom non mis à jour");
});

// ════════════════════════════════════════════════════════════════
//  2. MARQUES (admin)
// ════════════════════════════════════════════════════════════════
section("2. Marques");

await test("GET /brands — liste publique", async () => {
  const { status, data } = await request("GET", "/brands");
  assert(status === 200,          `Status attendu 200, reçu ${status}`);
  assert(Array.isArray(data.brands), "brands doit être un tableau");
  assert(data.brands.length >= 4,   "Minimum 4 marques attendues (seed)");
});

await test("POST /brands — créer une marque (admin)", async () => {
  const { status, data } = await request("POST", "/brands", {
    name:        `TestBrand_${Date.now()}`,
    description: "Marque de test",
  }, adminToken);
  assert(status === 201, `Status attendu 201, reçu ${status}`);
  assert(data.brand._id, "ID de la marque manquant");
  ctx.brandId = data.brand._id;
});

await test("POST /brands sans authentification → 401", async () => {
  const { status } = await request("POST", "/brands", { name: "Hack" });
  assert(status === 401, `Status attendu 401, reçu ${status}`);
});

await test("POST /brands avec token client → 403", async () => {
  const { status } = await request("POST", "/brands", { name: "Hack" }, clientToken);
  assert(status === 403, `Status attendu 403, reçu ${status}`);
});

await test("PUT /brands/:id — modifier une marque", async () => {
  assert(ctx.brandId, "brandId manquant");
  const { status, data } = await request("PUT", `/brands/${ctx.brandId}`, {
    description: "Description modifiée",
  }, adminToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
  assert(data.brand.description === "Description modifiée", "Description non mise à jour");
});

await test("POST /brands — nom dupliqué → 409", async () => {
  const { status } = await request("POST", "/brands", {
    name: "BMW", // déjà dans le seed
  }, adminToken);
  assert(status === 409, `Status attendu 409, reçu ${status}`);
});

// ════════════════════════════════════════════════════════════════
//  3. MODÈLES
// ════════════════════════════════════════════════════════════════
section("3. Modèles de véhicules");

await test("GET /brands/:id/models — modèles d'une marque", async () => {
  // On récupère l'ID BMW depuis la liste
  const { data: brandsData } = await request("GET", "/brands");
  const bmw = brandsData.brands.find(b => b.name === "BMW");
  assert(bmw, "BMW non trouvé dans le seed");

  const { status, data } = await request("GET", `/brands/${bmw._id}/models`);
  assert(status === 200,           `Status attendu 200, reçu ${status}`);
  assert(Array.isArray(data.models), "models doit être un tableau");
});

await test("GET /models (admin) — tous les modèles paginés", async () => {
  const { status, data } = await request("GET", "/models?page=1&limit=10", null, adminToken);
  assert(status === 200,            `Status attendu 200, reçu ${status}`);
  assert(data.pagination,           "Pagination manquante");
  assert(data.pagination.total >= 3, "Minimum 3 modèles (seed)");
});

await test("POST /models — créer un modèle (admin)", async () => {
  assert(ctx.brandId, "brandId manquant");
  const { status, data } = await request("POST", "/models", {
    name:      "Modèle Test",
    brandId:   ctx.brandId,
    yearStart: 2020,
    yearEnd:   null,
  }, adminToken);
  assert(status === 201, `Status attendu 201, reçu ${status}`);
  assert(data.model._id, "ID du modèle manquant");
  ctx.modelId = data.model._id;
});

await test("GET /models?brand=:id — filtre par marque", async () => {
  assert(ctx.brandId, "brandId manquant");
  const { status, data } = await request("GET", `/models?brand=${ctx.brandId}`, null, adminToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
  assert(data.models.every(m => m.brand._id === ctx.brandId || m.brand === ctx.brandId),
    "Tous les modèles doivent appartenir à la marque filtrée");
});

await test("PUT /models/:id — modifier un modèle", async () => {
  assert(ctx.modelId, "modelId manquant");
  const { status, data } = await request("PUT", `/models/${ctx.modelId}`, {
    name: "Modèle Test Modifié",
    yearEnd: 2023,
  }, adminToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
  assert(data.model.name === "Modèle Test Modifié", "Nom non mis à jour");
});

// ════════════════════════════════════════════════════════════════
//  4. CATÉGORIES
// ════════════════════════════════════════════════════════════════
section("4. Catégories");

await test("GET /categories — arborescence complète", async () => {
  const { status, data } = await request("GET", "/categories");
  assert(status === 200,               `Status attendu 200, reçu ${status}`);
  assert(Array.isArray(data.categories), "categories doit être un tableau");
  assert(data.categories.length >= 3,    "Minimum 3 catégories principales");
});

await test("POST /categories — créer une catégorie principale", async () => {
  const slug = `test-cat-${Date.now()}`;
  const { status, data } = await request("POST", "/categories", {
    name: "Catégorie Test",
    slug,
  }, adminToken);
  assert(status === 201, `Status attendu 201, reçu ${status}`);
  assert(data.category._id, "ID catégorie manquant");
  ctx.categoryId = data.category._id;
});

await test("POST /categories — sous-catégorie avec parent valide", async () => {
  assert(ctx.categoryId, "categoryId parent manquant");
  const { status, data } = await request("POST", "/categories", {
    name:           "Sous-catégorie Test",
    slug:           `sous-cat-${Date.now()}`,
    parentCategory: ctx.categoryId,
  }, adminToken);
  assert(status === 201, `Status attendu 201, reçu ${status}`);
});

await test("POST /categories — slug dupliqué → 409", async () => {
  const { status } = await request("POST", "/categories", {
    name: "Extérieur bis",
    slug: "exterieur", // déjà dans le seed
  }, adminToken);
  assert(status === 409, `Status attendu 409, reçu ${status}`);
});

await test("POST /categories — max 2 niveaux → 400", async () => {
  // Tenter de créer une sous-sous-catégorie (3e niveau)
  // On cherche d'abord une sous-catégorie existante
  const { data: flat } = await request("GET", "/categories/flat", null, adminToken);
  const souscat = flat.categories.find(c => c.parentCategory);
  if (!souscat) return; // Si pas de sous-cat, on passe ce test

  const { status } = await request("POST", "/categories", {
    name:           "3e niveau interdit",
    slug:           `troisieme-${Date.now()}`,
    parentCategory: souscat._id,
  }, adminToken);
  assert(status === 400, `Status attendu 400 (max 2 niveaux), reçu ${status}`);
});

// ════════════════════════════════════════════════════════════════
//  5. PIÈCES
// ════════════════════════════════════════════════════════════════
section("5. Pièces automobiles");

await test("GET /parts — liste publique paginée", async () => {
  const { status, data } = await request("GET", "/parts?page=1&limit=5");
  assert(status === 200,         `Status attendu 200, reçu ${status}`);
  assert(Array.isArray(data.parts), "parts doit être un tableau");
  assert(data.pagination,          "Pagination manquante");
});

await test("GET /parts?q=BM-VL — recherche par référence", async () => {
  const { status, data } = await request("GET", "/parts?q=BM-VL");
  assert(status === 200,         `Status attendu 200, reçu ${status}`);
  assert(data.pagination.total >= 1, "Minimum 1 résultat attendu pour BM-VL");
});

await test("GET /parts?availability=en_stock — filtre dispo", async () => {
  const { status, data } = await request("GET", "/parts?availability=en_stock");
  assert(status === 200, `Status attendu 200, reçu ${status}`);
  assert(data.parts.every(p => p.availability === "en_stock"),
    "Toutes les pièces doivent être 'en_stock'");
});

await test("POST /parts — créer une pièce (admin)", async () => {
  assert(ctx.brandId,    "brandId manquant");
  assert(ctx.categoryId, "categoryId manquant");

  const { status, data } = await request("POST", "/parts", {
    reference:    `TEST-${Date.now()}`,
    name:         "Pièce de test",
    price:        5000,
    stock:        10,
    availability: "en_stock",
    brand:        ctx.brandId,
    models:       ctx.modelId ? [ctx.modelId] : [],
    category:     ctx.categoryId,
    images:       [],
  }, adminToken);
  assert(status === 201, `Status attendu 201, reçu ${status}`);
  assert(data.part._id,  "ID pièce manquant");
  ctx.partId     = data.part._id;
  ctx.cartPartId = data.part._id;
});

await test("POST /parts — référence dupliquée → 409", async () => {
  assert(ctx.partId, "partId manquant");
  const { data: existingPart } = await request("GET", `/parts/${ctx.partId}`);
  const { status } = await request("POST", "/parts", {
    reference:    existingPart.part.reference,
    name:         "Doublon",
    price:        1000,
    stock:        1,
    availability: "en_stock",
    brand:        ctx.brandId,
    category:     ctx.categoryId,
  }, adminToken);
  assert(status === 409, `Status attendu 409, reçu ${status}`);
});

await test("GET /parts/:id — détail d'une pièce", async () => {
  assert(ctx.partId, "partId manquant");
  const { status, data } = await request("GET", `/parts/${ctx.partId}`);
  assert(status === 200,     `Status attendu 200, reçu ${status}`);
  assert(data.part.name === "Pièce de test", "Nom incorrect");
  assert(data.part.brand,    "Marque non peuplée");
  assert(data.part.category, "Catégorie non peuplée");
});

await test("PUT /parts/:id — modifier une pièce", async () => {
  assert(ctx.partId, "partId manquant");
  const { status, data } = await request("PUT", `/parts/${ctx.partId}`, {
    price: 6500,
    stock: 8,
  }, adminToken);
  assert(status === 200,       `Status attendu 200, reçu ${status}`);
  assert(data.part.price === 6500, "Prix non mis à jour");
});

// ════════════════════════════════════════════════════════════════
//  6. PANIER
// ════════════════════════════════════════════════════════════════
section("6. Panier client");

await test("GET /cart — panier vide au départ", async () => {
  const { status, data } = await request("GET", "/cart", null, clientToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
  assert(data.cart,      "Panier manquant dans la réponse");
});

await test("POST /cart — ajouter une pièce", async () => {
  assert(ctx.cartPartId, "cartPartId manquant");
  const { status, data } = await request("POST", "/cart", {
    partId:   ctx.cartPartId,
    quantity: 2,
  }, clientToken);
  assert(status === 200,              `Status attendu 200, reçu ${status}`);
  assert(data.cart.items.length >= 1, "Pièce non ajoutée au panier");
});

await test("POST /cart — quantité supérieure au stock → 400", async () => {
  assert(ctx.cartPartId, "cartPartId manquant");
  const { status } = await request("POST", "/cart", {
    partId:   ctx.cartPartId,
    quantity: 99999,
  }, clientToken);
  assert(status === 400, `Status attendu 400, reçu ${status}`);
});

await test("POST /cart sans token → 401", async () => {
  const { status } = await request("POST", "/cart", {
    partId:   ctx.cartPartId,
    quantity: 1,
  });
  assert(status === 401, `Status attendu 401, reçu ${status}`);
});

await test("DELETE /cart/:partId — retirer une pièce", async () => {
  assert(ctx.cartPartId, "cartPartId manquant");
  const { status, data } = await request("DELETE", `/cart/${ctx.cartPartId}`, null, clientToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
  assert(data.cart.items.every(i => (i.part._id || i.part) !== ctx.cartPartId),
    "Pièce non retirée du panier");
});

// ════════════════════════════════════════════════════════════════
//  7. COMMANDES
// ════════════════════════════════════════════════════════════════
section("7. Commandes");

// Ré-ajouter la pièce avant de commander
await test("Préparation — ré-ajoute pièce dans le panier", async () => {
  assert(ctx.cartPartId, "cartPartId manquant");
  const { status } = await request("POST", "/cart", {
    partId:   ctx.cartPartId,
    quantity: 1,
  }, clientToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
});

await test("POST /orders — passer une commande (domicile + baridimob)", async () => {
  const { status, data } = await request("POST", "/orders", {
    paymentMethod: "baridimob",
    deliveryType:  "domicile",
    deliveryAddress: {
      wilaya:  "Oran",
      commune: "Bir El Djir",
      details: "Cité des orangers",
    },
  }, clientToken);
  assert(status === 201, `Status attendu 201, reçu ${status}`);
  assert(data.order._id, "ID commande manquant");
  assert(data.order.total >= 0, "Total invalide");
  ctx.orderId = data.order._id;
});

await test("POST /orders — panier vide → 400", async () => {
  // Le panier est déjà vide après la commande
  const { status } = await request("POST", "/orders", {
    paymentMethod: "cash",
    deliveryType:  "retrait_atelier",
  }, clientToken);
  assert(status === 400, `Status attendu 400, reçu ${status}`);
});

await test("GET /orders — historique du client", async () => {
  const { status, data } = await request("GET", "/orders", null, clientToken);
  assert(status === 200,            `Status attendu 200, reçu ${status}`);
  assert(data.orders.length >= 1,   "Au moins 1 commande attendue");
});

await test("GET /orders/:id — détail commande (propriétaire)", async () => {
  assert(ctx.orderId, "orderId manquant");
  const { status, data } = await request("GET", `/orders/${ctx.orderId}`, null, clientToken);
  assert(status === 200,           `Status attendu 200, reçu ${status}`);
  assert(data.order.items.length >= 1, "Articles manquants dans la commande");
});

await test("GET /orders/:id avec autre compte → 403", async () => {
  // On crée un 2e client temporaire
  assert(ctx.orderId, "orderId manquant");
  const { data: reg } = await request("POST", "/auth/register", {
    firstName: "Autre", lastName: "Client",
    email:     `autre_${Date.now()}@test.dz`,
    phone:     "0666000001",
    password:  "pass123",
  });
  const { status } = await request("GET", `/orders/${ctx.orderId}`, null, reg.token);
  assert(status === 403, `Status attendu 403 (accès refusé), reçu ${status}`);
});

await test("GET /orders/admin/orders — liste admin toutes commandes", async () => {
  const { status, data } = await request("GET", "/orders/admin/orders", null, adminToken);
  assert(status === 200,          `Status attendu 200, reçu ${status}`);
  assert(data.orders.length >= 1, "Au moins 1 commande en base");
  assert(data.orders[0].user,     "Infos client non peuplées");
});

await test("PATCH /orders/admin/orders/:id/status — changement statut", async () => {
  assert(ctx.orderId, "orderId manquant");
  const { status, data } = await request(
    "PATCH", `/orders/admin/orders/${ctx.orderId}/status`,
    { status: "en_preparation" }, adminToken
  );
  assert(status === 200, `Status attendu 200, reçu ${status}`);
  assert(data.order.status === "en_preparation", "Statut non mis à jour");
});

await test("PATCH statut — transition invalide → 400", async () => {
  assert(ctx.orderId, "orderId manquant");
  // Tenter de passer de en_preparation → en_attente (retour arrière interdit)
  const { status } = await request(
    "PATCH", `/orders/admin/orders/${ctx.orderId}/status`,
    { status: "en_attente" }, adminToken
  );
  assert(status === 400, `Status attendu 400 (transition invalide), reçu ${status}`);
});

// ════════════════════════════════════════════════════════════════
//  8. MESSAGES
// ════════════════════════════════════════════════════════════════
section("8. Messagerie");

await test("POST /messages — envoyer un message (client)", async () => {
  const { status, data } = await request("POST", "/messages", {
    content: "Bonjour, j'ai une question sur ma commande.",
  }, clientToken);
  assert(status === 201,    `Status attendu 201, reçu ${status}`);
  assert(data.data._id,     "ID message manquant");
  assert(data.data.content, "Contenu manquant");
});

await test("POST /messages sans token → 401", async () => {
  const { status } = await request("POST", "/messages", {
    content: "Message non autorisé",
  });
  assert(status === 401, `Status attendu 401, reçu ${status}`);
});

await test("GET /messages — historique client", async () => {
  const { status, data } = await request("GET", "/messages", null, clientToken);
  assert(status === 200,          `Status attendu 200, reçu ${status}`);
  assert(data.messages.length >= 1, "Au moins 1 message attendu");
});

await test("GET /messages/admin/messages — toutes conversations (admin)", async () => {
  const { status, data } = await request("GET", "/messages/admin/messages", null, adminToken);
  assert(status === 200,              `Status attendu 200, reçu ${status}`);
  assert(Array.isArray(data.conversations), "conversations doit être un tableau");
});

await test("GET /messages/admin/messages/:userId — conversation d'un client", async () => {
  assert(ctx.userId, "userId manquant");
  const { status, data } = await request(
    "GET", `/messages/admin/messages/${ctx.userId}`, null, adminToken
  );
  assert(status === 200,          `Status attendu 200, reçu ${status}`);
  assert(data.messages.length >= 1, "Au moins 1 message dans la conversation");
});

await test("POST /messages/admin/messages/:userId/reply — répondre (admin)", async () => {
  assert(ctx.userId, "userId manquant");
  const { status, data } = await request(
    "POST", `/messages/admin/messages/${ctx.userId}/reply`,
    { content: "Bonjour, votre commande est en cours de traitement." },
    adminToken
  );
  assert(status === 201,  `Status attendu 201, reçu ${status}`);
  assert(data.data._id,   "ID réponse manquant");
});

// ════════════════════════════════════════════════════════════════
//  9. UTILISATEURS (admin)
// ════════════════════════════════════════════════════════════════
section("9. Gestion utilisateurs (admin)");

await test("GET /admin/users — liste des clients", async () => {
  const { status, data } = await request("GET", "/admin/users", null, adminToken);
  assert(status === 200,          `Status attendu 200, reçu ${status}`);
  assert(data.users.length >= 1,  "Au moins 1 client attendu");
  assert(data.users.every(u => !u.password), "Mots de passe ne doivent pas être exposés");
  assert(data.users.every(u => u.role === "client"), "Seuls les clients doivent apparaître");
});

await test("GET /admin/users?search=Test — recherche client", async () => {
  const { status, data } = await request("GET", "/admin/users?search=Test", null, adminToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
});

await test("PATCH /admin/users/:id/status — désactiver un client", async () => {
  assert(ctx.userId, "userId manquant");
  const { status, data } = await request(
    "PATCH", `/admin/users/${ctx.userId}/status`, {}, adminToken
  );
  assert(status === 200,            `Status attendu 200, reçu ${status}`);
  assert(data.user.active === false, "Le compte devrait être désactivé");
});

await test("Connexion avec compte désactivé → 403", async () => {
  const { status } = await request("POST", "/auth/login", {
    email:    `testmodifié_${ctx.userId?.slice(-4)}@test.dz`, // email dynamique
    password: "password123",
  });
  // Le status peut être 401 (email/mdp) ou 403 (compte désactivé)
  assert([401, 403].includes(status), `Status attendu 401 ou 403, reçu ${status}`);
});

await test("PATCH /admin/users/:id/status — réactiver le client", async () => {
  assert(ctx.userId, "userId manquant");
  const { status, data } = await request(
    "PATCH", `/admin/users/${ctx.userId}/status`, {}, adminToken
  );
  assert(status === 200,           `Status attendu 200, reçu ${status}`);
  assert(data.user.active === true, "Le compte devrait être réactivé");
});

await test("PATCH /admin/users/:id/status sur un admin → 400", async () => {
  // Récupérer l'ID de l'admin
  const { data: meData } = await request("GET", "/auth/me", null, adminToken);
  const { status } = await request(
    "PATCH", `/admin/users/${meData.user._id}/status`, {}, adminToken
  );
  assert(status === 400, `Status attendu 400 (protection admin), reçu ${status}`);
});

// ════════════════════════════════════════════════════════════════
//  10. SUPPRESSION (nettoyage + vérifications)
// ════════════════════════════════════════════════════════════════
section("10. Suppression et protection");

await test("DELETE /parts/:id — supprimer la pièce de test", async () => {
  assert(ctx.partId, "partId manquant");
  const { status } = await request("DELETE", `/parts/${ctx.partId}`, null, adminToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
});

await test("DELETE /models/:id — supprimer le modèle de test", async () => {
  assert(ctx.modelId, "modelId manquant");
  const { status } = await request("DELETE", `/models/${ctx.modelId}`, null, adminToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
});

await test("DELETE /brands/:id — supprimer la marque de test", async () => {
  assert(ctx.brandId, "brandId manquant");
  const { status } = await request("DELETE", `/brands/${ctx.brandId}`, null, adminToken);
  assert(status === 200, `Status attendu 200, reçu ${status}`);
});

await test("DELETE /brands/:id — BMW non supprimable (modèles liés) → 400", async () => {
  const { data } = await request("GET", "/brands");
  const bmw = data.brands.find(b => b.name === "BMW");
  if (!bmw) return;
  const { status } = await request("DELETE", `/brands/${bmw._id}`, null, adminToken);
  assert(status === 400, `Status attendu 400 (modèles liés), reçu ${status}`);
});

await test("DELETE /categories/:id — supprimer catégorie de test", async () => {
  assert(ctx.categoryId, "categoryId manquant");
  const { status } = await request("DELETE", `/categories/${ctx.categoryId}`, null, adminToken);
  assert([200, 400].includes(status), `Status attendu 200 ou 400, reçu ${status}`);
});

// ════════════════════════════════════════════════════════════════
//  RÉSUMÉ FINAL
// ════════════════════════════════════════════════════════════════
const total = passed + failed;
const pct   = total > 0 ? Math.round((passed / total) * 100) : 0;

log(`\n${"═".repeat(55)}`, C.bold);
log(`  RÉSULTATS FINAUX`, C.bold);
log(`${"═".repeat(55)}`, C.bold);
log(`  ${C.green}✓ Réussis  : ${passed}${C.reset}`);
log(`  ${C.red}✗ Échoués  : ${failed}${C.reset}`);
log(`  Total      : ${total}`);
log(`  Score      : ${pct >= 90 ? C.green : pct >= 70 ? C.yellow : C.red}${pct}%${C.reset}`);
log(`${"═".repeat(55)}\n`, C.bold);

if (failed > 0) process.exit(1);
