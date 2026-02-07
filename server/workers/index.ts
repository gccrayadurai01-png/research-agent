/**
 * BullMQ Workers Entry Point
 * Run with: npm run worker
 */

import './apolloWorker';
import './llmWorker';

console.log('BullMQ workers started');
console.log('- Apollo worker: listening for apollo_lookup jobs');
console.log('- LLM worker: listening for llm_summary jobs');

// Keep process alive
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down workers...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down workers...');
  process.exit(0);
});
