const workflows = {
  sortmedia: {
    prompt: "Choose a library and preview its organization plan.",
    columns: ["File", "Capture information", "Planned destination"],
    actions: ["Preview plan", "Apply example plan", "Undo example run"],
    initial: "No files have moved. Choose Preview plan to review the destinations first.",
    cases: {
      "Camera imports": {
        rows: [
          ["DSC_1042.NEF", "2025-07-18 · RAW", "2025/07/18/DSC_1042.NEF"],
          ["DSC_1042.JPG", "2025-07-18 · JPEG companion", "2025/07/18/DSC_1042.JPG"],
          ["DSC_1042.XMP", "Sidecar · follows RAW", "2025/07/18/DSC_1042.XMP"],
          ["IMG_5318.JPG", "2025-07-21 · JPEG", "2025/07/21/IMG_5318.JPG"],
        ],
        outcomes: [
          "4 moves proposed. The RAW, JPEG and XMP files stay together. No files have moved.",
          "4 example moves recorded in run history. Original paths are saved for hash-verified undo.",
          "4 example files restored to their original paths.",
        ],
      },
      "Live Photos and duplicates": {
        rows: [
          ["IMG_7031.HEIC", "2025-08-03 · Live Photo", "2025/08/03/IMG_7031.HEIC"],
          ["IMG_7031.MOV", "Motion companion", "2025/08/03/IMG_7031.MOV"],
          ["holiday-copy.HEIC", "Same SHA-256 as IMG_7031.HEIC", "Skipped in this example"],
        ],
        outcomes: [
          "2 moves proposed. The photo and motion clip stay together. An exact duplicate is flagged and skipped in this example.",
          "2 example moves recorded. The skipped duplicate remains in place.",
          "Both example moves were reversed. The duplicate remains in place.",
        ],
      },
    },
    rowAt(row, stage) {
      return [row[0], row[1], stage === 0 || stage === 3 ? "Original location" : row[2]];
    },
  },
  userdock: {
    prompt: "Choose a local account and inspect a proposed group change.",
    columns: ["Local account", "Current or planned groups", "Access being evaluated"],
    actions: ["Inspect access", "Simulate membership", "Apply example change"],
    initial: "The sample account has its original groups. No changes have been made.",
    cases: {
      "Onboard an analyst": {
        rows: [["maya", "maya", "Read /srv/analytics/report.csv"], ["maya", "maya, analytics", "Granted through the analytics group"]],
        outcomes: [
          "Maya cannot read this example report with the current group membership.",
          "Simulation predicts read access via the analytics group. The account has not been modified.",
          "The sample account is now in analytics. The example permission check grants read access.",
        ],
      },
      "Review shared-folder access": {
        rows: [["alex", "alex", "Write to /srv/shared/design"], ["alex", "alex, design", "Group write permission on the shared directory"]],
        outcomes: [
          "Alex has no group write access to the example design directory.",
          "Adding design would grant group write access under these sample permissions. The account has not been modified.",
          "The example account now belongs to design. The simulated write check succeeds.",
        ],
      },
    },
    rowsAt(rows, stage) {
      return [rows[stage >= 2 ? 1 : 0]];
    },
    caption(stage) {
      return ["Current account", "Current account", "Proposed account (simulation)", "Updated sample account"][stage];
    },
  },
  faultlens: {
    prompt: "Choose an incident, scope the investigation and open the underlying records.",
    columns: ["Time", "Source", "Recorded evidence"],
    actions: ["Inspect time window", "Open first check", "Read original records"],
    initial: "The incident has a reported symptom. Inspect the time window to load the sample timeline.",
    cases: {
      "Service failed before restart": {
        rows: [
          ["02:12:44", "kernel journal", "Memory pressure was reported before the service exited."],
          ["02:12:47", "systemd", "reports.service: Main process exited, status=9/KILL"],
          ["02:13:03", "systemd", "reports.service: Scheduled restart job."],
        ],
        outcomes: [
          "The selected window contains memory pressure, a service exit and a scheduled restart.",
          "Check memory pressure and the service invocation around 02:12:47 before assigning a cause.",
          "Original sample records are visible. Coverage ends at 02:13:03, so recovery is not confirmed by this sample.",
        ],
      },
      "Application port stopped responding": {
        rows: [
          ["14:26:08", "systemd", "app.service: Main process exited, status=1/FAILURE"],
          ["14:26:09", "systemd", "app.service: Failed with result 'exit-code'."],
          ["14:27:00", "Local listening sockets", "No listener recorded on TCP port 8080."],
        ],
        outcomes: [
          "The app exited before the example socket check. The affected port is 8080.",
          "Check the service logs and whether a process owns the expected listener before changing firewall rules.",
          "The records show an exit and a later missing listener. They do not establish what caused the process to exit.",
        ],
      },
    },
    rowsAt(rows, stage) {
      if (stage === 0) return [["—", "Sample incident", "Select Inspect time window to load the evidence."]];
      if (stage === 1) return rows.map(([time, source]) => [time, source, "Record available"]);
      if (stage === 2) return rows.slice(0, 2);
      return rows;
    },
  },
  serverupdateops: {
    prompt: "Choose a host workload and follow the change from assessment to verification.",
    columns: ["Target", "Installed or observed", "Candidate or check"],
    actions: ["Run sample assessment", "Review update plan", "Apply example update", "Verify installed state"],
    initial: "The sample host is registered. Start with a read-only assessment.",
    cases: {
      "Debian APT security update": {
        rows: [
          ["libssl3", "3.0.15-1~deb12u1", "3.0.15-1~deb12u2"],
          ["openssl", "3.0.15-1~deb12u1", "3.0.15-1~deb12u2"],
        ],
        outcomes: [
          "Read-only assessment found two candidate package updates.",
          "Review the exact package versions together before applying the example change.",
          "The simulation applied both updates. The post-update check is still pending.",
          "The post-update check confirms both sample packages match the approved versions.",
        ],
      },
      "Compose stack update": {
        rows: [
          ["frontend", "sha256:80b4…671a", "sha256:c328…f0b1"],
          ["database", "sha256:192a…80d0", "Unchanged"],
        ],
        outcomes: [
          "Read-only inventory found an approved candidate for frontend. Database remains outside this change.",
          "The plan targets frontend only. Compare the platform image digests before proceeding.",
          "The sample frontend rollout finished. The deployed digest has not yet been verified.",
          "Verification confirms frontend matches the intended digest and database remained unchanged.",
        ],
      },
    },
    rowAt(row, stage) {
      const [target, installed, candidate] = row;
      const changed = candidate !== "Unchanged";
      if (stage === 0) return [target, installed, "Not assessed"];
      if (stage < 3) return row;
      return [target, changed ? candidate : installed, stage === 3 ? "Verification pending" : changed ? "Verified" : "Unchanged · verified"];
    },
  },
};

const section = document.querySelector("[data-workflow]");
if (section) {
  const workflow = workflows[section.dataset.workflow];
  const select = section.querySelector("select");
  const table = section.querySelector("table");
  const caption = table.querySelector("caption");
  const body = table.querySelector("tbody");
  const status = section.querySelector("[role=status]");
  const next = section.querySelector("[data-next]");
  const reset = section.querySelector("[data-reset]");
  let stage = 0;

  function appendRow(container, values, headings = false) {
    const row = container.insertRow();
    values.forEach((value, index) => {
      const cell = document.createElement(headings || index === 0 ? "th" : "td");
      if (headings || index === 0) cell.scope = headings ? "col" : "row";
      cell.textContent = value;
      row.append(cell);
    });
  }

  function render() {
    const scenario = workflow.cases[select.value];
    const rows = workflow.rowsAt ? workflow.rowsAt(scenario.rows, stage) : scenario.rows;
    body.replaceChildren();
    rows.forEach((row) => appendRow(body, workflow.rowAt ? workflow.rowAt(row, stage) : row));
    caption.textContent = workflow.caption ? workflow.caption(stage) : select.value;
    status.textContent = stage ? scenario.outcomes[stage - 1] : workflow.initial;
    next.disabled = stage === workflow.actions.length;
    next.textContent = workflow.actions[stage] || "Workflow complete";
    reset.disabled = stage === 0;
  }

  section.querySelector("[data-prompt]").textContent = workflow.prompt;
  Object.keys(workflow.cases).forEach((name) => select.add(new Option(name, name)));
  appendRow(table.querySelector("thead"), workflow.columns, true);
  select.addEventListener("change", () => {
    stage = 0;
    render();
  });
  next.addEventListener("click", () => {
    stage += 1;
    render();
    if (next.disabled) reset.focus();
  });
  reset.addEventListener("click", () => {
    stage = 0;
    render();
    next.focus();
  });
  render();
  section.querySelector("[data-controls]").hidden = false;
}
