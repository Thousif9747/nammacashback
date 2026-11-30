const localTrial =
  ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname) &&
  new URLSearchParams(window.location.search).get("trial") === "1";

if (localTrial) {
  window.initCMS({
    config: {
      backend: { name: "test-repo" },
      local_backend: false,
      publish_mode: "simple",
    },
  });
} else {
  window.initCMS();
}
