// Run against the isolated mobile chat fixture with agent-browser eval --stdin.
(async () => {
  if (location.port !== "8091" || health.model !== "mobile-fixture-no-gpu") throw new Error("Use the isolated mobile fixture");
  const check = (condition, message) => { if (!condition) throw new Error(message); };
  await changeThread();
  const layout = $("chat-layout");
  layout.value = "mobile";
  layout.dispatchEvent(new Event("change"));
  setComposerCollapsed(false);
  const picture = {kind: "image", name: "unreadable.png", url: "data:image/png;base64,YQ=="};
  const note = {kind: "file", name: "sent.txt", text: "sent attachment"};
  const next = {kind: "file", name: "next.txt", text: "next attachment"};
  attachments = [picture, note];
  $("input").value = "Original question";
  const originalFetch = window.fetch;
  let enterRequest, rejectRequest;
  const entered = new Promise(resolve => { enterRequest = resolve; });
  window.fetch = (url, options) => {
    if (url !== "v1/chat/completions") return originalFetch(url, options);
    enterRequest();
    return new Promise(resolve => { rejectRequest = resolve; });
  };
  try {
    const sending = send();
    await entered;
    setComposerCollapsed(false);
    $("input").value = "  New draft";
    attachments.push(next);
    rejectRequest(new Response(JSON.stringify({error: {message: "the image could not be read: fixture"}}), {status: 400}));
    await sending;
    await threadQueue;
    check($("input").value === "Original question\n\n  New draft", "Recovery preserves the new draft");
    check(attachments.map(a => a.name).join(",") === "unreadable.png,sent.txt,next.txt", "Recovery preserves both sets of attachments");
    check(!messages.length && !busy, "Rejected turn is removed from history and Send is idle");
    check(!composerCollapsed, "Recovered mobile draft is visible");
    return {passed: 4};
  } finally {
    window.fetch = originalFetch;
  }
})();
