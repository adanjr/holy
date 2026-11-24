import "dotenv/config";
import express from "express";
import { makeRenderQueue } from "./render-queue";
import { bundle } from "@remotion/bundler";
import path from "node:path";
import { ensureBrowser } from "@remotion/renderer";
import cors from "cors";

const { PORT = 3000, REMOTION_SERVE_URL } = process.env;

function setupApp({ remotionBundleUrl }: { remotionBundleUrl: string }) {
  const app = express();

  const rendersDir = path.resolve("renders");

  const queue = makeRenderQueue({
    port: Number(PORT),
    serveUrl: remotionBundleUrl,
    rendersDir,
  });

  app.use(cors({ origin: "*" }));

  // Host renders on /renders
 
  app.use(express.json({ limit: "10mb" }));

  // Endpoint to create a new job
  app.post("/renders", async (req, res) => {
    const { inputProps, videoConfig } = req.body;

     console.log("ðŸ“¥ Received videoConfig:", videoConfig);
      console.log("ðŸ“¥ Received scenes:", inputProps.scenes.map((s: any) => ({
        id: s.id,
        duration: s.duration,
        type: typeof s.duration
      })));

    if (!inputProps?.scenes?.length) {
      return res.status(400).json({
        error: "inputProps.scenes is required",
      });
    }

    const jobId = queue.createJob({ 
      inputProps,
      videoConfig,
     });

    res.json({ jobId });
  });

  // Endpoint to get a job status
  app.get("/renders/:jobId", (req, res) => {
    const jobId = req.params.jobId;
    const job = queue.jobs.get(jobId);

    if (!job) {
      res.status(404).json({ error: "Render job not found. The render service may have restarted." });
      return;
    }

    res.json(job);
  });

  // Endpoint to cancel a job
  app.delete("/renders/:jobId", (req, res) => {
    const jobId = req.params.jobId;

    const job = queue.jobs.get(jobId);

    if (!job) {
      res.status(404).json({ message: "Job not found" });
      return;
    }

    if (job.status !== "queued" && job.status !== "in-progress") {
      res.status(400).json({ message: "Job is not cancellable" });
      return;
    }

    job.cancel();

    res.json({ message: "Job cancelled" });
  });

  app.use("/renders", express.static(rendersDir));

  return app;
}

async function main() {
  await ensureBrowser();

  const remotionBundleUrl = REMOTION_SERVE_URL
    ? REMOTION_SERVE_URL
    : await bundle({
        entryPoint: path.resolve("./remotion/index.ts"),
        onProgress(progress) {
          console.info(`Bundling Remotion project: ${progress}%`);
        },
      });

  const app = setupApp({ remotionBundleUrl });

  app.listen(PORT, () => {
    console.info(`Server is running on port ${PORT}`);
  });
}

main();
