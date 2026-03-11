import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-53d1d424/health", (c) => {
  return c.json({ status: "ok" });
});

// Signup endpoint
app.post("/make-server-53d1d424/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, businessDetails } = body;

    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    // Create Supabase admin client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // Create user with admin client
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: businessDetails || {},
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log("Signup error:", error);
      return c.json({ error: error.message }, 400);
    }

    // Store business details in KV store
    if (businessDetails && data.user) {
      await kv.set(`user_details:${data.user.id}`, JSON.stringify(businessDetails));
    }

    return c.json({ 
      success: true, 
      user: { 
        id: data.user.id, 
        email: data.user.email 
      } 
    });
  } catch (error) {
    console.log("Signup error:", error);
    return c.json({ error: "Failed to create user" }, 500);
  }
});

// Get user details endpoint (protected)
app.get("/make-server-53d1d424/user/details", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (error || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Get business details from KV store
    const detailsJson = await kv.get(`user_details:${user.id}`);
    const details = detailsJson ? JSON.parse(detailsJson) : null;

    return c.json({ 
      user: { 
        id: user.id, 
        email: user.email 
      },
      businessDetails: details
    });
  } catch (error) {
    console.log("Get user details error:", error);
    return c.json({ error: "Failed to get user details" }, 500);
  }
});

// Update user details endpoint (protected)
app.put("/make-server-53d1d424/user/details", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (error || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = await c.req.json();
    const { businessDetails } = body;

    // Update business details in KV store
    await kv.set(`user_details:${user.id}`, JSON.stringify(businessDetails));

    return c.json({ success: true });
  } catch (error) {
    console.log("Update user details error:", error);
    return c.json({ error: "Failed to update user details" }, 500);
  }
});

Deno.serve(app.fetch);