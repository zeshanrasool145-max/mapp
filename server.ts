import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import path from "path";

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

const PORT = 3000;

// In-memory storage for real-time demo (since we don't have a DB)
let listings: any[] = [
  {
    id: '1',
    farmerName: 'Fazal-U-Rasool',
    cropType: 'Wheat',
    quantity: 500,
    quality: 'A',
    location: 'Okara, Punjab',
    basePrice: 4500,
    description: 'High quality golden wheat, freshly harvested. Moisture content below 12%.',
    imageUrl: 'https://picsum.photos/seed/wheat/400/300',
    status: 'OPEN',
    offers: [
      { id: 'o1', brokerName: 'Waqas Traders', amount: 4400, timestamp: Date.now() - 100000 },
      { id: 'o2', brokerName: 'Ali Grains', amount: 4550, timestamp: Date.now() - 50000 }
    ],
    createdAt: Date.now() - 200000
  },
  {
    id: '2',
    farmerName: 'Qamar Hanif',
    cropType: 'Maize',
    quantity: 1200,
    quality: 'B',
    location: 'Sahiwal, Punjab',
    basePrice: 3200,
    description: 'Hybrid maize suitable for poultry feed.',
    imageUrl: 'https://picsum.photos/seed/maize/400/300',
    status: 'OPEN',
    offers: [],
    createdAt: Date.now() - 500000
  }
];
let messages: Record<string, any[]> = {};
let notifications: Record<string, any[]> = {};

// Broadcast helper
const broadcast = (data: any) => {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
};

app.use(express.json());

// API Routes
app.get("/api/listings", (req, res) => {
  res.json(listings);
});

app.post("/api/listings", (req, res) => {
  const listing = req.body;
  listings.unshift(listing);
  broadcast({ type: "NEW_LISTING", payload: listing });
  res.status(201).json(listing);
});

app.post("/api/offers", (req, res) => {
  const { listingId, offer } = req.body;
  const listing = listings.find(l => l.id === listingId);
  if (listing) {
    listing.offers.push(offer);
    broadcast({ type: "NEW_OFFER", payload: { listingId, offer } });
    res.status(201).json(offer);
  } else {
    res.status(404).send("Listing not found");
  }
});

app.get("/api/messages/:listingId", (req, res) => {
  const { listingId } = req.params;
  res.json(messages[listingId] || []);
});

app.post("/api/messages", (req, res) => {
  const { listingId, message } = req.body;
  if (!messages[listingId]) messages[listingId] = [];
  messages[listingId].push(message);
  broadcast({ type: "NEW_MESSAGE", payload: { listingId, message } });
  res.status(201).json(message);
});

app.post("/api/offers/accept", (req, res) => {
  const { listingId, offerId } = req.body;
  const listing = listings.find(l => l.id === listingId);
  if (listing) {
    listing.status = "ACCEPTED";
    listing.acceptedOfferId = offerId;
    broadcast({ type: "OFFER_ACCEPTED", payload: { listingId, offerId } });
    res.json(listing);
  } else {
    res.status(404).send("Listing not found");
  }
});

app.post("/api/offers/decline", (req, res) => {
  const { listingId, offerId } = req.body;
  const listing = listings.find(l => l.id === listingId);
  if (listing) {
    listing.offers = listing.offers.filter((o: any) => o.id !== offerId);
    broadcast({ type: "OFFER_DECLINED", payload: { listingId, offerId } });
    res.json(listing);
  } else {
    res.status(404).send("Listing not found");
  }
});

app.post("/api/listings/complete", (req, res) => {
  const { listingId } = req.body;
  const listing = listings.find(l => l.id === listingId);
  if (listing) {
    listing.status = "COMPLETED";
    broadcast({ type: "DEAL_COMPLETED", payload: { listingId } });
    res.json(listing);
  } else {
    res.status(404).send("Listing not found");
  }
});

// Vite middleware for development
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist/index.html"));
    });
  }
}

setupVite().then(() => {
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
});

wss.on("connection", (ws) => {
  console.log("Client connected");
  // Send initial state
  ws.send(JSON.stringify({ type: "INIT", payload: { listings } }));

  ws.on("close", () => console.log("Client disconnected"));
});
