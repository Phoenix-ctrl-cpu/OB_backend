import { Response } from "express";

/**
 * Type for stream generator functions that accept a writeRow callback
 */
type StreamGenerator = (
  writeRow: (row: string) => Promise<void> | void,
) => Promise<void>;

/**
 * Streams CSV data to HTTP response with proper backpressure handling
 * @param res Express response object
 * @param streamGenerator Function that generates the CSV stream and calls writeRow for each row
 * @returns Promise that resolves when streaming is complete
 */
export async function streamCsvResponse(
  res: Response,
  streamGenerator: StreamGenerator,
): Promise<void> {
  // Create writeRow function with backpressure handling
  const writeRow = (row: string): Promise<void> => {
    return new Promise<void>((resolve, reject) => {
      const canContinue = res.write(row + "\n");
      if (canContinue) {
        // If write was successful, resolve immediately
        resolve();
      } else {
        // If write buffer is full, wait for drain event
        res.once("drain", resolve);
        res.once("error", reject);
      }
    });
  };

  // Execute the stream generator with the writeRow callback
  await streamGenerator(writeRow);

  // End the response
  res.end();
}
