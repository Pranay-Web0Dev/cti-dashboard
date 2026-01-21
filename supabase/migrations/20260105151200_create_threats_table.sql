/*
  # Create Cyber Threat Intelligence Database Schema

  ## Overview
  This migration creates the core threats table for the Cyber Threat Intelligence Dashboard.
  
  ## New Tables
  
  ### `threats`
  Stores cyber threat intelligence records including IP addresses, domains, and threat details.
  
  - `id` (uuid, primary key) - Unique identifier for each threat
  - `ip_or_domain` (text, required) - IP address or domain name associated with the threat
  - `threat_type` (text, required) - Type of threat (Phishing, Malware, DDoS, Ransomware, etc.)
  - `risk_level` (text, required) - Risk severity level (Low, Medium, High, Critical)
  - `description` (text, required) - Detailed description of the threat
  - `detected_at` (timestamptz, required) - When the threat was detected
  - `created_by` (uuid, references auth.users) - User who created the record
  - `created_at` (timestamptz) - When the record was created
  - `updated_at` (timestamptz) - When the record was last updated

  ## Security
  
  - Enable Row Level Security (RLS) on threats table
  - All authenticated users can view threat data (SELECT)
  - Only authenticated users can insert new threat records (INSERT)
  - Users can only update their own threat records (UPDATE)
  - Users can only delete their own threat records (DELETE)
*/

-- Create threats table
CREATE TABLE IF NOT EXISTS threats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_or_domain text NOT NULL,
  threat_type text NOT NULL,
  risk_level text NOT NULL,
  description text NOT NULL,
  detected_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE threats ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all threats
CREATE POLICY "Authenticated users can view all threats"
  ON threats
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Authenticated users can insert threats
CREATE POLICY "Authenticated users can insert threats"
  ON threats
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

-- Policy: Users can update their own threats
CREATE POLICY "Users can update their own threats"
  ON threats
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Policy: Users can delete their own threats
CREATE POLICY "Users can delete their own threats"
  ON threats
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_threats_threat_type ON threats(threat_type);
CREATE INDEX IF NOT EXISTS idx_threats_risk_level ON threats(risk_level);
CREATE INDEX IF NOT EXISTS idx_threats_detected_at ON threats(detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_threats_ip_or_domain ON threats(ip_or_domain);