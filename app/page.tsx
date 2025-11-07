"use client";

import { useMemo, useState } from "react";

type Option = { label: string; url?: string; note?: string };

type Category = {
  key: string;
  title: string;
  purpose: string;
  options: Option[];
};

const CATEGORIES: Category[] = [
  {
    key: "llm",
    title: "Code Generation (AI Core)",
    purpose:
      "The brain that generates, debugs, and explains code based on your prompt.",
    options: [
      { label: "Gemini API (free tier)", url: "https://ai.google.dev/" },
      { label: "Groq (fast Llama/Mixtral)", url: "https://groq.com" },
      {
        label: "Self-hosted Llama/Mistral",
        url: "https://huggingface.co/spaces",
        note: "Run small models on Hugging Face Spaces",
      },
    ],
  },
  {
    key: "orchestration",
    title: "Agent Orchestration (Logic)",
    purpose:
      "Manage multi-agent workflows (Planner, Coder, Debugger), tools, and memory.",
    options: [
      { label: "CrewAI (Python)", url: "https://www.crewai.com/" },
      { label: "LangChain (Python/JS)", url: "https://langchain.com" },
      { label: "AutoGen (Microsoft)", url: "https://microsoft.github.io/autogen/" },
    ],
  },
  {
    key: "ide",
    title: "Online IDE & Execution",
    purpose: "Where code is written, run, and the final app is viewed.",
    options: [
      { label: "VS Code Dev Containers", url: "https://code.visualstudio.com/docs/devcontainers/containers" },
      { label: "CodeSandbox (free tier)", url: "https://codesandbox.io" },
      { label: "Streamlit (web UI)", url: "https://streamlit.io" },
    ],
  },
  {
    key: "search",
    title: "Web Search & Context",
    purpose:
      "Ground your agent with web search and retrieval for up-to-date knowledge.",
    options: [
      { label: "Serper API", url: "https://serper.dev" },
      { label: "Google Custom Search", url: "https://programmablesearchengine.google.com/" },
    ],
  },
];

const DEFAULTS: Record<string, string> = {
  llm: "Groq (fast Llama/Mixtral)",
  orchestration: "LangChain (Python/JS)",
  ide: "CodeSandbox (free tier)",
  search: "Serper API",
};

function useSelections() {
  const [choices, setChoices] = useState<Record<string, string>>(DEFAULTS);
  const set = (k: string, v: string) => setChoices((c) => ({ ...c, [k]: v }));
  return { choices, set };
}

function InstallSnippet({ choices }: { choices: Record<string, string> }) {
  const snippet = useMemo(() => {
    const useLangChain = choices.orchestration.includes("LangChain");
    const useCrewAI = choices.orchestration.includes("CrewAI");

    if (useLangChain) {
      return {
        title: "Python (LangChain + Groq/Gemini)",
        install: `pip install langchain groq google-generativeai python-dotenv`,
        code: `import os\nfrom dotenv import load_dotenv\nfrom langchain import hub\nfrom langchain_openai import ChatOpenAI\nfrom langchain_google_genai import ChatGoogleGenerativeAI\nfrom langchain_groq import ChatGroq\n\nload_dotenv()\n\n# Select an LLM based on your choice\nprovider = "${choices.llm}"\nif "Groq" in provider:\n    llm = ChatGroq(model="llama-3.1-70b-versatile", groq_api_key=os.environ.get("GROQ_API_KEY"))\nelif "Gemini" in provider:\n    llm = ChatGoogleGenerativeAI(model="gemini-1.5-pro", google_api_key=os.environ.get("GOOGLE_API_KEY"))\nelse:\n    # Fallback to an OpenAI-compatible endpoint if self-hosted\n    llm = ChatOpenAI(base_url=os.environ.get("OPENAI_BASE_URL"), api_key=os.environ.get("OPENAI_API_KEY"))\n\nfrom langchain_core.prompts import ChatPromptTemplate\nprompt = ChatPromptTemplate.from_template("You are a helpful coding assistant. {task}")\nchain = prompt | llm\nprint(chain.invoke({"task": "Write a Python function to reverse a string."}))`,
        env: `# .env\nGROQ_API_KEY=\nGOOGLE_API_KEY=\nOPENAI_BASE_URL=\nOPENAI_API_KEY=`,
      };
    }

    if (useCrewAI) {
      return {
        title: "Python (CrewAI + Groq/Gemini)",
        install: `pip install crewai groq google-generativeai python-dotenv`,
        code: `import os\nfrom dotenv import load_dotenv\nfrom crewai import Agent, Task, Crew\nload_dotenv()\n\nprovider = "${choices.llm}"\nif "Groq" in provider:\n    from langchain_groq import ChatGroq\n    llm = ChatGroq(model="llama-3.1-70b-versatile", groq_api_key=os.environ.get("GROQ_API_KEY"))\nelif "Gemini" in provider:\n    from langchain_google_genai import ChatGoogleGenerativeAI\n    llm = ChatGoogleGenerativeAI(model="gemini-1.5-pro", google_api_key=os.environ.get("GOOGLE_API_KEY"))\nelse:\n    from langchain_openai import ChatOpenAI\n    llm = ChatOpenAI(base_url=os.environ.get("OPENAI_BASE_URL"), api_key=os.environ.get("OPENAI_API_KEY"))\n\nplanner = Agent(role="Planner", goal="Design a coding plan", backstory="Expert software architect", llm=llm)\ncoder = Agent(role="Coder", goal="Implement the plan", backstory="Senior engineer", llm=llm)\n\nplan_task = Task(description="Propose a plan to build a CLI todo app in Python.", agent=planner)\ncode_task = Task(description="Generate the implementation using Typer and SQLite.", agent=coder)\ncrew = Crew(agents=[planner, coder], tasks=[plan_task, code_task])\nprint(crew.kickoff())`,
        env: `# .env\nGROQ_API_KEY=\nGOOGLE_API_KEY=\nOPENAI_BASE_URL=\nOPENAI_API_KEY=`,
      };
    }

    return {
      title: "JavaScript (LangChainJS + Groq/Gemini)",
      install: `npm i langchain @langchain/groq @langchain/google-genai dotenv`,
      code: `import 'dotenv/config';\nimport { ChatGroq } from '@langchain/groq';\nimport { ChatGoogleGenerativeAI } from '@langchain/google-genai';\n\nconst provider = '${choices.llm}';\nlet model;\nif (provider.includes('Groq')) {\n  model = new ChatGroq({ model: 'llama-3.1-70b-versatile', apiKey: process.env.GROQ_API_KEY });\n} else if (provider.includes('Gemini')) {\n  model = new ChatGoogleGenerativeAI({ model: 'gemini-1.5-pro', apiKey: process.env.GOOGLE_API_KEY });\n} else {\n  // self-hosted OpenAI-compatible\n  const { ChatOpenAI } = await import('@langchain/openai');\n  model = new ChatOpenAI({ baseURL: process.env.OPENAI_BASE_URL, apiKey: process.env.OPENAI_API_KEY });\n}\n\nconst res = await model.invoke('Write a Node.js function to sum an array.');\nconsole.log(res.content);`,
      env: `# .env\nGROQ_API_KEY=\nGOOGLE_API_KEY=\nOPENAI_BASE_URL=\nOPENAI_API_KEY=`,
    };
  }, [choices]);

  return (
    <div className="card">
      <h3>Starter Snippet</h3>
      <p className="small">Opinionated scaffold based on your selections.</p>
      <div className="row" style={{ marginTop: "0.5rem" }}>
        <button className="button" onClick={() => navigator.clipboard.writeText(snippet.install)}>Copy Install</button>
        <button className="button secondary" onClick={() => navigator.clipboard.writeText(snippet.env)}>Copy .env</button>
        <button className="button secondary" onClick={() => navigator.clipboard.writeText(snippet.code)}>Copy Code</button>
      </div>
      <p style={{ marginTop: "1rem" }}><span className="badge">Install</span></p>
      <pre><code>{snippet.install}</code></pre>
      <p><span className="badge">.env</span></p>
      <pre><code>{snippet.env}</code></pre>
      <p><span className="badge">Code</span></p>
      <pre><code>{snippet.code}</code></pre>
    </div>
  );
}

export default function Page() {
  const { choices, set } = useSelections();

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="title">Agentic Stack Planner</div>
          <div className="subtitle">Free alternatives to build a Replit-like Agent</div>
        </div>
        <a className="button secondary" href="https://vercel.com" target="_blank" rel="noreferrer">Deploy on Vercel</a>
      </div>

      <div className="grid">
        {CATEGORIES.map((c) => (
          <div className="card half" key={c.key}>
            <h3>{c.title}</h3>
            <p className="small">{c.purpose}</p>

            <div className="row" style={{ marginTop: "0.5rem" }}>
              <label htmlFor={`sel-${c.key}`} className="small" style={{ alignSelf: "center" }}>Selected:</label>
              <select
                id={`sel-${c.key}`}
                className="select"
                value={choices[c.key]}
                onChange={(e) => set(c.key, e.target.value)}
              >
                {c.options.map((o) => (
                  <option key={o.label} value={o.label}>{o.label}</option>
                ))}
              </select>
              <button
                className="button secondary"
                onClick={() => {
                  const selected = c.options.find((o) => o.label === choices[c.key]);
                  if (selected?.url) window.open(selected.url, "_blank");
                }}
              >Open Link</button>
            </div>

            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: "28%" }}>Option</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {c.options.map((o) => (
                  <tr key={o.label}>
                    <td>
                      <a className="link" href={o.url} target="_blank" rel="noreferrer">{o.label}</a>
                    </td>
                    <td className="small">{o.note || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        <InstallSnippet choices={choices} />

        <div className="card">
          <h3>Export Plan</h3>
          <p className="small">Download your chosen stack as JSON.</p>
          <div className="row" style={{ marginTop: "0.5rem" }}>
            <button
              className="button"
              onClick={() => {
                const blob = new Blob([JSON.stringify(choices, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "agentic-stack.json";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >Download JSON</button>
          </div>
        </div>
      </div>

      <div className="footer">Built for deployment on Vercel. No server required.</div>
    </div>
  );
}
