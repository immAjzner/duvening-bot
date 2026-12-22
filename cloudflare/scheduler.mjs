const dispatchUrl =
  "https://api.github.com/repos/immAjzner/duvening-bot/actions/workflows/daily.yml/dispatches";

const jerusalemHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jerusalem",
  hour: "2-digit",
  hourCycle: "h23",
});

function isInDeliveryWindow(time) {
  const hour = Number(jerusalemHour.format(time));
  return hour >= 4 && hour < 11;
}

export default {
  async scheduled(controller, env) {
    if (!isInDeliveryWindow(controller.scheduledTime) || !isInDeliveryWindow(Date.now())) {
      return;
    }

    const token = env.GITHUB_DISPATCH_TOKEN;
    if (!token) {
      throw new Error("GITHUB_DISPATCH_TOKEN is missing");
    }

    const response = await fetch(dispatchUrl, {
      method: "POST",
      redirect: "error",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "duvening-bot-scheduler",
        "X-GitHub-Api-Version": "2026-03-10",
      },
      body: JSON.stringify({ ref: "main", inputs: { scheduled_delivery: true } }),
    });

    if (!response.ok) {
      throw new Error(`GitHub workflow dispatch failed with HTTP ${response.status}`);
    }
  },
};
