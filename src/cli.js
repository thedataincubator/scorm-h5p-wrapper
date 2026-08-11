#!/usr/bin/env node

const chalk = require("chalk");
const { convertH5pToScorm } = require("./converter");
const fs = require("fs-extra");
const filesize = require("filesize");
const path = require("path");

const args = process.argv.slice(2);

// Help text
const showHelp = () => {
  console.log(`
${chalk.bold("scorm-h5p-converter CLI")}

${chalk.bold("Usage:")}
  node src/cli.js <h5p-file-path> [options]

${chalk.bold("Arguments:")}
  <h5p-file-path>  Path to the H5P file to convert

${chalk.bold("Options:")}
  -o, --output <dir>      Output directory for SCORM file (default: current directory)
  -t, --temp <dir>        Temporary directory for workspace (default: ./temp)
  -m, --mastery <score>   Mastery score for SCORM (default: undefined)
  -h, --help             Show this help message

${chalk.bold("Examples:")}
  node src/cli.js myfile.h5p
  node src/cli.js myfile.h5p -o ./scorm-output -m 80
  node src/cli.js myfile.h5p --output ./scorm-output --mastery 80
`);
};

// Parse arguments
let h5pFilePath = "";
let outputDir = ".";
let tempDir = "temp";
let masteryScore = undefined;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];

  if (arg === "-h" || arg === "--help") {
    showHelp();
    process.exit(0);
  } else if (arg === "-o" || arg === "--output") {
    outputDir = args[++i];
  } else if (arg === "-t" || arg === "--temp") {
    tempDir = args[++i];
  } else if (arg === "-m" || arg === "--mastery") {
    masteryScore = args[++i];
  } else if (!arg.startsWith("-")) {
    h5pFilePath = arg;
  }
}

// Validate required arguments
if (!h5pFilePath) {
  console.error(chalk.red("Error: H5P file path is required"));
  showHelp();
  process.exit(1);
}

// Main conversion function
(async () => {
  try {
    console.log(
      chalk.blue(
        new Date().toLocaleString() + " - Starting H5P to SCORM conversion"
      )
    );

    // Get file size before conversion
    const stats = await fs.stat(h5pFilePath);
    const fileSizeFormatted = filesize(stats.size);

    // Perform conversion
    const result = await convertH5pToScorm(
      h5pFilePath,
      outputDir,
      tempDir,
      masteryScore
    );

    const outputPath = path.join(outputDir, result.filename);

    // Get output file size
    const outputStats = await fs.stat(outputPath);
    const outputSizeFormatted = filesize(outputStats.size);

    console.log(
      chalk.green(
        new Date().toLocaleString() +
          " - Successfully converted H5P to SCORM package"
      )
    );
    console.log(chalk.green(`  Input file: ${h5pFilePath} (${fileSizeFormatted})`));
    console.log(chalk.green(`  Output file: ${outputPath} (${outputSizeFormatted})`));
    console.log(chalk.green(`  Content type: ${result.contentType}`));
    if (masteryScore) {
      console.log(chalk.green(`  Mastery score: ${masteryScore}`));
    }
  } catch (error) {
    console.error(chalk.red("Error: " + error.message));
    process.exit(1);
  }
})();
