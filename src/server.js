// const jsonServer = require('json-server');
// const server = jsonServer.create();
// const middlewares = jsonServer.defaults();
// const path = require('path');
// const fs = require('fs');
// const low = require('lowdb');
// const FileSync = require('lowdb/adapters/FileSync');

// // Define the API prefix
// const API_PREFIX = '/api/v1';

// // Directory for JSON files
// const dataDir = path.join(__dirname, 'data');

// // Create a map of resource names to lowdb instances
// const dbMap = {};
// fs.readdirSync(dataDir).forEach(file => {
//   if (file.endsWith('.json')) {
//     const resourceName = file.replace('.json', ''); // e.g., 'customer', 'product'
//     const adapter = new FileSync(path.join(dataDir, file));
//     dbMap[resourceName] = low(adapter);
//   }
// });

// // Create a merged DB for json-server router
// const db = {};
// Object.keys(dbMap).forEach(resource => {
//   db[resource] = dbMap[resource].get(resource).value() || [];
// });

// // Create router with merged data
// const router = jsonServer.router(db, { id: 'id' });

// // Custom ID generation
// router.db._.id = 'id';
// router.db._.createId = function (coll) {
//   return String(coll.length + 1);
// };

// // Apply middlewares
// server.use(middlewares);
// server.use(jsonServer.bodyParser);

// // Import response constants
// const { loginResponses, profileResponses } = require('./responses');

// // Custom API handlers
// const apiHandlers = {
//   'auth/login': (req, res) => {
//     const { username, password } = req.body;
//     console.log("username and password ",username,password);
//     if (!username || !password || username.length <= 3 || password.length <= 6) {
//       return res.status(400).jsonp(loginResponses.badRequest);
//     }
//     const users = dbMap.users.get('users').value() || [];
//     const user = users.find(u => u.username === username && u.password === password);
//      console.log(loginResponses.success['jwt'],"users details ",user);

//     if (user) {
//       // Use the success response constant and add the token dynamically
//       res.jsonp({ ...user, ['jwt']:loginResponses.success['jwt'] });
//     } else {
//       // Use the failure response constant
//       res.status(401).jsonp(loginResponses.failure);
//     }
//   },

//   'profile': (req, res) => {
//     const userProfile = db.users[0];

//     if (userProfile) {
//       // Use the success response constant and add the profile data
//       res.jsonp({ ...profileResponses.success, profile: { username: userProfile.username, id: userProfile.id } });
//     } else {
//       res.status(404).jsonp(profileResponses.failure);
//     }
//   }
// };

// // Register custom routes with API prefix
// Object.entries(apiHandlers).forEach(([path, handler]) => {
//   const fullPath = `${API_PREFIX}/${path}`;
//   // Use POST for login, GET for profile
//   if (path === 'auth/login') {
//     server.post(fullPath, handler);
//   } else {
//     server.get(fullPath, handler);
//   }
//   console.log(`Registered handler for: ${fullPath}`);
// });

// // Custom middleware to handle POST requests and write to correct file
// // Custom middleware to handle POST, PUT, and DELETE requests
// server.use((req, res, next) => {
//   const resource = req.path.replace(`${API_PREFIX}/`, '').split('/')[0]; // e.g., 'products'
//   if (!dbMap[resource]) return next(); // Skip if resource doesn't exist

//   if (req.method === 'POST') {
//     const data = req.body;
//     // Ensure the data has an 'id' (string, per createId)
//     if (!data.id) {
//       data.id = String(dbMap[resource].get(resource).value().length + 1);
//     }
//     try {
//       // Persist to the correct JSON file
//       dbMap[resource].get(resource).push(data).write();
//       // Update in-memory db for router consistency
//       db[resource] = dbMap[resource].get(resource).value();
//       return res.jsonp(data);
//     } catch (e) {
//       return res.status(500).jsonp({ error: 'Failed to save data' });
//     }
//   } else if (req.method === 'PUT') {
//     const id = req.path.split('/').pop(); // e.g., '/api/v1/products/1' -> '1'
//     const data = req.body;
//     try {
//       // Update the resource in the correct JSON file
//       const resourceData = dbMap[resource].get(resource);
//       const index = resourceData.findIndex(item=> String(item.id) === String(id)).value();
//       //const index = resourceData.findIndex({ id }).value();
//       if (index === -1) {
//         return res.status(404).jsonp({ error: `${resource} not found` });
//       }
//       resourceData.splice(index, 1, { ...data, id }).write();
//       // Update in-memory db
//       db[resource] = dbMap[resource].get(resource).value();
//       return res.jsonp(data);
//     } catch (e) {
//       return res.status(500).jsonp({ error: 'Failed to update data' });
//     }
//   } else if (req.method === 'DELETE') {
//     const id = req.path.split('/').pop();
//     try {
//       // Delete from the correct JSON file
//       const resourceData = dbMap[resource].get(resource);
//      const index = resourceData.findIndex(item=> String(item.id) === String(id)).value();
//       if (index === -1) {
//         return res.status(404).jsonp({ error: `${resource} not found` });
//       }
//       resourceData.splice(index, 1).write();
//       // Update in-memory db
//       db[resource] = dbMap[resource].get(resource).value();
//       return res.status(204).jsonp({});
//     } catch (e) {
//       return res.status(500).jsonp({ error: 'Failed to delete data' });
//     }
//   }

//   next();
// });

// // Apply router for other CRUD operations
// server.use(API_PREFIX, router);

// server.listen(3000, () => {
//   console.log('JSON Server is running on port 3000');
// });

// NEW CODE:-
const jsonServer = require("json-server");
const server = jsonServer.create();
const middlewares = jsonServer.defaults();
const path = require("path");
const fs = require("fs");
const low = require("lowdb");
const FileSync = require("lowdb/adapters/FileSync");

// Define the API prefix
const API_PREFIX = "/api/v1";

// Directory for JSON files
const dataDir = path.join(__dirname, "data");

// Create a map of resource names to lowdb instances
const dbMap = {};
fs.readdirSync(dataDir).forEach((file) => {
  if (file.endsWith(".json")) {
    const resourceName = file.replace(".json", ""); // e.g., 'customer', 'product'
    const adapter = new FileSync(path.join(dataDir, file));
    dbMap[resourceName] = low(adapter);
  }
});

// Create a merged DB for json-server router
const db = {};
Object.keys(dbMap).forEach((resource) => {
  db[resource] = dbMap[resource].get(resource).value() || [];
});

// Create router with merged data
const router = jsonServer.router(db, { id: "id" });

// Custom ID generation
router.db._.id = "id";
router.db._.createId = function (coll) {
  return String(coll.length + 1);
};

// Apply middlewares
server.use(middlewares);
server.use(jsonServer.bodyParser);

// Import response constants
const { loginResponses, profileResponses } = require("./responses");

// Custom API handlers
const apiHandlers = {
  "auth/login": (req, res) => {
    const { email, password } = req.body;
    console.log("email and password ", email, password);
    if (!email || !password || password.length <= 6) {
      return res.status(400).jsonp(loginResponses.badRequest);
    }
    const users = dbMap.users.get("users").value() || [];
    const user = users.find(
      (u) => u.email === email && u.password === password,
    );
    //console.log(loginResponses.success['jwt'],"users details ",user);

    if (user) {
      // Use the success response constant and add the token dynamically
      res.jsonp({ ...user, ["jwt"]: loginResponses.success["jwt"] });
      // const {password: _removed, ...safeUser }=user;
      // res.jsonp({jwt:loginResponses.successjwt , user: safeUser});
    } else {
      // Use the failure response constantf
      res.status(401).jsonp(loginResponses.failure);
    }
  },

  profile: (req, res) => {
    const userProfile = db.users[0];

    if (userProfile) {
      // Use the success response constant and add the profile data
      res.jsonp({
        ...profileResponses.success,
        profile: { username: userProfile.username, id: userProfile.id },
      });
    } else {
      res.status(404).jsonp(profileResponses.failure);
    }
  },
  "datasets": (req, res) => {
    const datasets = db.datasets.map((d) => ({ id: d.id, name: d.name, classification: d.classification, source_type: d.source_type }));
    res.json(datasets);
  },
  'lineage': (req, res) => {
    const lineageData = db.lineage;
    const datasets = db.datasets;
    const orgUnit = db.organization_unit;

    const datasetId = parseInt(req.query.dataset_id);
    console.log(datasetId)

    // Filter lineage entries for this dataset
    const lineageEntries = lineageData.filter(
      (l) => l.dataset_id === datasetId,
    );

    // Build upstream + downstream info
    // Dang se id nikal lineageEntries map krke upstream aur downstream dataset id le rhe hai
    const upstream = lineageEntries.map((l) => {
      const ds = orgUnit.find((d) => d.id === l.dataset_id);
      return {
        id: l.upstream_dataset_id,
        name: ds ? ds.name : null,
      };
    });

    const downstream = lineageEntries.map((l) => {
      const ds = orgUnit.find((d) => d.id === l.downstream_dataset_id);
      return {
        id: l.downstream_dataset_id,
        name: ds ? ds.name : null,
      };
    });

    // Build nodes + edges for React Flow
    const nodes = [
      ...upstream.map((u, index) => ({
        id: `up-${u.id}`,
        data: { label: u.name },
        position: { x: 0, y: 0 + (index * 100) },
      })),
      {
        id: `main-${datasetId}`,
        data: { label: datasets.find((d) => d.id === datasetId)?.name },
        position: { x: 250, y: 0 },
      },
      ...downstream.map((d, index) => ({
        id: `down-${d.id}`,
        data: { label: d.name },
        position: { x: 500, y: 0 + (index * 100) },
      })),
    ];

    const edges = [
      ...upstream.map((u) => ({
        id: `e-up-${u.id}`,
        source: `up-${u.id}`,
        target: `main-${datasetId}`,
      })),
      ...downstream.map((d) => ({
        id: `e-down-${d.id}`,
        source: `main-${datasetId}`,
        target: `down-${d.id}`,
      })),
    ];

    res.json({ datasetId, upstream, downstream, nodes, edges });
  },
  "audit-logs": (req, res) => {
    const auditLogs = db["audit-logs"] || [];
    res.json(auditLogs);
  },
  "system-audit-log": (req, res) => {
    const systemLogs = db["system-audit-log"] || [];
    res.json(systemLogs);
  },
  "compliance-reports": (req, res) => {
    const reports = db["compliance-reports"] || [];
    res.json(reports);
  },
};

// Register custom routes with API prefix
Object.entries(apiHandlers).forEach(([path, handler]) => {
  const fullPath = `${API_PREFIX}/${path}`;
  // Use POST for login, GET for profile
  if (path === "auth/login") {
    server.post(fullPath, handler);
  } else {
    server.get(fullPath, handler);
  }
  console.log(`Registered handler for: ${fullPath}`);
});

// Middleware to transform governance_policy responses
server.use((req, res, next) => {
  if (req.path === `${API_PREFIX}/governance_policy` && req.method === 'GET') {
    const policies = db.governance_policy || [];

    // Transform each policy to normalize field names
    const transformedPolicies = policies.map(policy => {
      const transformed = {
        ...policy,
        policyType: policy.policyType || policy.policy_type || policy.type || 'GENERAL',
        status: (policy.status || 'ACTIVE').toUpperCase()
      };

      // Add datasets array if dataset_ids exists
      if (policy.dataset_ids && Array.isArray(policy.dataset_ids)) {
        transformed.datasets = policy.dataset_ids.map(id => ({ id }));
      } else if (policy.dataset_id) {
        transformed.datasets = [{ id: policy.dataset_id }];
      }

      return transformed;
    });

    return res.json(transformedPolicies);
  }
  next();
});


// Custom middleware to handle POST requests and write to correct file
// Custom middleware to handle POST, PUT, and DELETE requests
server.use((req, res, next) => {
  const resource = req.path.replace(`${API_PREFIX}/`, "").split("/")[0]; // e.g., 'products'
  if (!dbMap[resource]) return next(); // Skip if resource doesn't exist

  if (req.method === "POST") {
    const data = req.body;
    // Ensure the data has an 'id' (string, per createId)
    if (!data.id) {
      const collection = dbMap[resource].get(resource).value();
      const maxId = collection.reduce((max, item) => {
        const id = Number(item.id);
        return isNaN(id) ? max : Math.max(max, id);
      }, 0);
      data.id = String(maxId + 1);
    }
    try {
      // Persist to the correct JSON file
      dbMap[resource].get(resource).push(data).write();
      // Update in-memory db for router consistency
      db[resource] = dbMap[resource].get(resource).value();
      return res.jsonp(data);
    } catch (e) {
      return res.status(500).jsonp({ error: "Failed to save data" });
    }
  } else if (req.method === "PUT") {
    const id = req.path.split("/").pop(); // e.g., '/api/v1/products/1' -> '1'
    const data = req.body;
    try {
      // Update the resource in the correct JSON file
      const resourceData = dbMap[resource].get(resource);
      const collection = resourceData.value(); // Get the actual array
      const index = collection.findIndex((item) => String(item.id) === String(id));

      if (index === -1) {
        return res.status(404).jsonp({ error: `${resource} not found` });
      }

      const existing = collection[index];
      const updated = { ...existing, ...data, id }; // Merge existing with new data

      resourceData.splice(index, 1, updated).write();
      // Update in-memory db
      db[resource] = dbMap[resource].get(resource).value();
      return res.jsonp(updated);
    } catch (e) {
      return res.status(500).jsonp({ error: "Failed to update data" });
    }
  } else if (req.method === "DELETE") {
    const id = req.path.split("/").pop();
    try {
      // Delete from the correct JSON file
      const resourceData = dbMap[resource].get(resource);
      const collection = resourceData.value();
      const index = collection.findIndex((item) => String(item.id) === String(id));
      if (index === -1) {
        return res.status(404).jsonp({ error: `${resource} not found` });
      }
      resourceData.splice(index, 1).write();
      // Update in-memory db
      db[resource] = dbMap[resource].get(resource).value();
      return res.status(204).jsonp({});
    } catch (e) {
      return res.status(500).jsonp({ error: "Failed to delete data" });
    }
  }

  next();
});

// Apply router for other CRUD operations
server.use(API_PREFIX, router);

server.listen(3000, () => {
  console.log("JSON Server is running on port 3000");
});
