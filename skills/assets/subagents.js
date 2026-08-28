(() => {
  "use strict";

  const SNAPSHOT_PATH = "/skills/data/subagent-registry.json";
  const IMPLEMENTATION_STATES = new Set(["REAL", "PROTOTYPE", "DECLARED_ONLY"]);
  const EXECUTION_SCOPES = new Set(["LOCAL_ONLY", "HOST_BOUND", "PUBLIC_READ_ONLY"]);
  const CONNECTION_STATES = new Set(["CONNECTED", "NOT_CONNECTED", "UNKNOWN"]);
  const AVAILABILITY_STATES = new Set(["INVOKABLE", "INSPECTABLE_ONLY", "UNAVAILABLE"]);
  const AUTHORITY_STATES = new Set(["OBSERVE", "COMPOSE_CANDIDATE", "REVIEW", "NONE"]);
  const TRANSLATION_KEY = /^skills\.agents\.cell\.[a-z]+\.(name|summary|boundary)$/;

  const gridNode = document.getElementById("subagent-grid");
  const statusNode = document.getElementById("subagent-status");
  const runtimeNode = document.getElementById("subagent-runtime-state");
  const skillCountNode = document.getElementById("subagent-skill-count");
  const receiptNode = document.getElementById("subagent-receipt-state");
  let snapshot = null;

  function element(name, className, value) {
    const node = document.createElement(name);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = String(value);
    return node;
  }

  function translate(key) {
    if (!TRANSLATION_KEY.test(String(key))) return "DESCRIPTION HELD";
    return window.SemeAI_I18n?.t?.(key) || key;
  }

  function assertEnum(value, allowed, field) {
    if (!allowed.has(value)) throw new Error(`Unsupported ${field} state.`);
  }

  function validate(data) {
    if (data?.schema_version !== "semeai.subagent-box.v0.1") throw new Error("Unsupported subagent schema.");
    if (data.snapshot_kind !== "SANITIZED_STATIC_SNAPSHOT") throw new Error("Only sanitized static snapshots are public.");
    if (data.runtime?.live_instances !== null || data.runtime?.public_endpoint !== false) {
      throw new Error("The public snapshot must not claim a live worker runtime.");
    }
    assertEnum(data.runtime?.execution_scope, EXECUTION_SCOPES, "runtime scope");
    assertEnum(data.runtime?.connection_state, CONNECTION_STATES, "runtime connection");
    if (!Array.isArray(data.cells) || data.cells.length > 8) throw new Error("Invalid subagent cell collection.");
    data.cells.forEach((cell) => {
      assertEnum(cell.implementation_state, IMPLEMENTATION_STATES, "implementation");
      assertEnum(cell.execution_scope, EXECUTION_SCOPES, "execution scope");
      assertEnum(cell.connection_state, CONNECTION_STATES, "connection");
      assertEnum(cell.availability, AVAILABILITY_STATES, "availability");
      if (!Array.isArray(cell.authority) || cell.authority.some((state) => !AUTHORITY_STATES.has(state))) {
        throw new Error("Unsupported authority state.");
      }
      if (!TRANSLATION_KEY.test(cell.name_key) || !TRANSLATION_KEY.test(cell.summary_key) || !TRANSLATION_KEY.test(cell.boundary_key)) {
        throw new Error("Unbounded translation key.");
      }
    });
    return data;
  }

  async function loadSnapshot() {
    const response = await fetch(SNAPSHOT_PATH, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Subagent snapshot request failed (${response.status}).`);
    return validate(await response.json());
  }

  function fact(term, value, state) {
    const row = element("div", "subagent-axis");
    row.dataset.state = state || String(value).toLowerCase().replaceAll("_", "-");
    row.append(element("dt", "", term), element("dd", "", value));
    return row;
  }

  function renderCell(cell, index) {
    const article = element("article", "subagent-cell");
    article.setAttribute("data-subagent-cell", cell.cell_id);
    article.dataset.cellId = cell.cell_id;
    article.dataset.implementation = cell.implementation_state.toLowerCase();

    const head = element("header", "subagent-cell__head");
    head.append(
      element("span", "subagent-cell__index", String(index + 1).padStart(2, "0")),
      element("strong", "subagent-cell__state", cell.implementation_state),
    );
    article.append(head, element("h3", "", translate(cell.name_key)), element("p", "subagent-cell__summary", translate(cell.summary_key)));

    const axes = element("dl", "subagent-axes");
    axes.append(
      fact("EXECUTION", cell.execution_scope),
      fact("CONNECTION", cell.connection_state),
      fact("AVAILABILITY", cell.availability),
      fact("DECISION", cell.decision_state),
    );
    article.append(axes);

    const authority = element("div", "subagent-authority");
    authority.append(element("span", "", "BOUNDED AUTHORITY"));
    const authorityList = element("ul");
    cell.authority.forEach((item) => authorityList.append(element("li", "", item)));
    authority.append(authorityList);
    article.append(authority);

    const evidence = element("div", "subagent-evidence");
    evidence.append(element("span", "", "BACKING EVIDENCE"));
    const evidenceList = element("ul");
    cell.backing_evidence.forEach((item) => evidenceList.append(element("li", "", item)));
    evidence.append(evidenceList);
    article.append(evidence, element("p", "subagent-cell__boundary", translate(cell.boundary_key)));
    return article;
  }

  function render(data) {
    gridNode.replaceChildren(...data.cells.map(renderCell));
    runtimeNode.textContent = `${data.runtime.name} · ${data.runtime.connection_state}`;
    runtimeNode.dataset.state = data.runtime.connection_state.toLowerCase().replaceAll("_", "-");
    skillCountNode.textContent = `${data.catalog_summary.unique_skills} UNIQUE · ${data.catalog_summary.ready} READY`;
    receiptNode.textContent = data.public_receipts.length ? `${data.public_receipts.length} PUBLIC` : "NONE PUBLISHED";
    statusNode.textContent = `${data.snapshot_kind} · ${data.cells.length} CELLS · NO LIVE EXECUTION CLAIM`;
    statusNode.dataset.state = "ready";
    gridNode.dataset.state = "ready";
  }

  async function boot() {
    try {
      snapshot = await loadSnapshot();
      render(snapshot);
    } catch (error) {
      console.error(error);
      statusNode.textContent = "Structured subagent evidence could not be attached. The static authority boundary remains visible.";
      statusNode.dataset.state = "error";
    }
  }

  window.addEventListener("semeai:lang", () => {
    if (snapshot) render(snapshot);
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
