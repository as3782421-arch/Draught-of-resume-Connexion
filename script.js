// =============================================
//  AI RESUME ANALYZER - script.js
//  Built by Hawk Coders - K.R. Mangalam Univ
// =============================================

// 🔑 PASTE YOUR API KEY HERE
// Get it from: https://console.anthropic.com/
// Click "API Keys" → "Create Key" → Copy and paste below
const API_KEY = "YOUR_API_KEY_HERE";

// =============================================
async function analyzeResume() {

  const resumeText = document.getElementById("resumeInput").value.trim();
  const jobRole    = document.getElementById("jobRole").value;
  const errorMsg   = document.getElementById("errorMsg");
  const results    = document.getElementById("results");
  const btn        = document.getElementById("analyzeBtn");
  const btnText    = document.getElementById("btnText");
  const btnLoader  = document.getElementById("btnLoader");

  // --- Basic Validation ---
  errorMsg.classList.add("hidden");
  results.classList.add("hidden");

  if (!resumeText) {
    showError("Please paste your resume text first.");
    return;
  }
  if (!jobRole) {
    showError("Please select a job role.");
    return;
  }
  if (API_KEY === "YOUR_API_KEY_HERE") {
    showError("API key not set! Open script.js and replace YOUR_API_KEY_HERE with your actual key from console.anthropic.com");
    return;
  }

  // --- Show Loading State ---
  btn.disabled = true;
  btnText.classList.add("hidden");
  btnLoader.classList.remove("hidden");

  // --- Build the Prompt ---
  const prompt = `
You are an expert ATS (Applicant Tracking System) resume analyzer.

Analyze the resume below for the role of: ${jobRole}

Resume:
"""
${resumeText}
"""

Provide your analysis in this exact format:

ATS SCORE: [give a score out of 100]

✅ MATCHED SKILLS:
[List skills found in the resume that match the ${jobRole} role]

❌ MISSING SKILLS:
[List important skills for ${jobRole} that are NOT in the resume]

💪 STRENGTHS:
[2-3 strong points about this resume]

⚠️ WEAKNESSES:
[2-3 areas that need improvement]

📋 RECOMMENDATIONS:
[3-4 specific suggestions to improve this resume for ${jobRole}]

Keep feedback practical and student-friendly.
`;

  // --- Call Claude API ---
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [
          { role: "user", content: prompt }
        ]
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error?.message || "API request failed");
    }

    const data = await response.json();
    const analysisText = data.content[0].text;

    // --- Display Results ---
    displayResults(analysisText);

  } catch (err) {
    showError("Error: " + err.message + "\n\nMake sure your API key is correct.");
  } finally {
    // Reset button
    btn.disabled = false;
    btnText.classList.remove("hidden");
    btnLoader.classList.add("hidden");
  }
}

// =============================================
function displayResults(text) {
  const results        = document.getElementById("results");
  const resultsContent = document.getElementById("resultsContent");

  // Extract ATS score from response
  const scoreMatch = text.match(/ATS SCORE:\s*(\d+)/i);
  const score = scoreMatch ? parseInt(scoreMatch[1]) : null;

  let scoreBadge = "";
  if (score !== null) {
    let cls = score >= 70 ? "score-high" : score >= 40 ? "score-mid" : "score-low";
    let emoji = score >= 70 ? "🟢" : score >= 40 ? "🟡" : "🔴";
    scoreBadge = `<div class="score-badge ${cls}">${emoji} ATS Score: ${score}/100</div><br/>`;
  }

  // Remove the ATS SCORE line from text (already shown in badge)
  const cleanText = text.replace(/ATS SCORE:.*\n?/i, "").trim();

  resultsContent.innerHTML = scoreBadge + escapeHtml(cleanText);
  results.classList.remove("hidden");

  // Smooth scroll to results
  results.scrollIntoView({ behavior: "smooth", block: "start" });
}

// =============================================
function showError(message) {
  const errorMsg = document.getElementById("errorMsg");
  errorMsg.textContent = message;
  errorMsg.classList.remove("hidden");
}

// Prevent XSS - sanitize text before inserting as HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}