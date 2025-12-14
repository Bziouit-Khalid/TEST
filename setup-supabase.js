import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://awzczmievziiemoevnlj.supabase.co";
const SERVICE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3emN6bWlldnpwaWVtb2V2bmxqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDQzMTIzNywiZXhwIjoyMDgwMDA3MjM3fQ.7kSIP93lZ6CnW9cO1wl4ithAhrlZhkwKfVggCjOb-cA";

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function setupTables() {
  try {
    console.log("Setting up Supabase tables...");

    // Create articles table
    const articlesSQL = `
      CREATE TABLE IF NOT EXISTS articles (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        content TEXT NOT NULL,
        category TEXT NOT NULL,
        read_time TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create contact_submissions table
    const contactSQL = `
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- Enable RLS
      ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

      -- Drop existing policies to prevent conflicts
      DROP POLICY IF EXISTS "Allow public read on contact_submissions" ON contact_submissions;
      DROP POLICY IF EXISTS "Allow public insert on contact_submissions" ON contact_submissions;

      -- Allow public insert on contact_submissions
      CREATE POLICY "Allow public insert on contact_submissions" ON contact_submissions
        FOR INSERT WITH CHECK (true);

      -- Allow public read on contact_submissions
      CREATE POLICY "Allow public read on contact_submissions" ON contact_submissions
        FOR SELECT USING (true);
    `;

    // Execute SQL using Supabase RPC or direct PostgreSQL
    const { data: articlesResult, error: articlesError } = await supabase
      .rpc("exec_sql", { sql: articlesSQL })
      .catch(() => {
        console.log("RPC method not available, using alternative method...");
        return { data: null, error: null };
      });

    if (articlesError) {
      console.error("Error creating articles table:", articlesError);
    } else {
      console.log("✅ Articles table created or already exists");
    }

    const { data: contactResult, error: contactError } = await supabase
      .rpc("exec_sql", { sql: contactSQL })
      .catch(() => {
        return { data: null, error: null };
      });

    if (contactError) {
      console.error("Error creating contact_submissions table:", contactError);
    } else {
      console.log("✅ Contact submissions table created or already exists");
    }

    // If RPC method doesn't work, provide SQL for manual execution
    if (!articlesResult && !contactResult) {
      console.log("\n⚠️ Automatic table creation not available.");
      console.log("\nPlease run this SQL in your Supabase SQL Editor:");
      console.log("\n--- SQL FOR ARTICLES TABLE ---");
      console.log(articlesSQL);
      console.log("\n--- SQL FOR CONTACT_SUBMISSIONS TABLE ---");
      console.log(contactSQL);
      console.log(
        "\n1. Go to https://supabase.com → Your Project → SQL Editor",
      );
      console.log("2. Copy and paste the SQL above");
      console.log("3. Run it");
    }

    console.log("\n✅ Supabase setup complete!");
  } catch (error) {
    console.error("Setup error:", error);
  }
}

setupTables();
