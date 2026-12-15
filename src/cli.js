#!/usr/bin/env node

const chalk = require("chalk");
const { convertH5pToScorm } = require("./converter");
const fs = require("fs-extra");
const filesize = require("filesize");
const path = require("path");
const os = require("os");

const args = process.argv.slice(2);

// Help text
const showHelp = () => {
  console.log(`
${chalk.bold("scorm-h5p-wrapper CLI")}

${chalk.bold("Usage:")}
  node src/cli.js <h5p-file-path> [options]

${chalk.bold("Arguments:")}
  <h5p-file-path>  Path to the H5P file to convert

${chalk.bold("Options:")}
  -o, --output <path>      Output directory or filename (default: current directory)
                           - If a directory: creates file with input name + .zip extension
                           - If a filename/path: creates file with specified name
  -m, --mastery <score>    Mastery score for SCORM (default: undefined)
  -c, --components <file>  Path to H5P file containing components (optional, will be extracted into workspace)
  --config <key>=<value>   Config map values to get templated into the main index.html JS environment
  -h, --help               Show this help message

${chalk.bold("Examples:")}
  node src/cli.js myfile.h5p
  node src/cli.js myfile.h5p -o ./scorm-output -m 80
  node src/cli.js myfile.h5p --output ./scorm-output --mastery 80
  node src/cli.js myfile.h5p -o ./custom-name.zip
  node src/cli.js myfile.h5p -c components.h5p -o ./output/mypackage.zip
  node src/cli.js myfile.h5p --config splitURL=https://google.com
`);
};

// Parse arguments
let h5pFilePath = "";
let outputDir = ".";
let masteryScore = undefined;
let componentsFilePath = undefined;
let configMap = {};

for (let i = 0; i < args.length; i++) {
  const arg = args[i];

  if (arg === "-h" || arg === "--help") {
    showHelp();
    process.exit(0);
  } else if (arg === "-o" || arg === "--output") {
    outputDir = args[++i];
  } else if (arg === "-m" || arg === "--mastery") {
    masteryScore = args[++i];
  } else if (arg === "-c" || arg === "--components") {
    componentsFilePath = args[++i];
  } else if (arg === "--config") {
    const keyValue = args[++i];
    const ind = keyValue.indexOf("=");
    if (ind === -1) {
      console.error(chalk.red(`Error: Failed to parse key=value from ${keyValue}`));
      process.exit(1);
    }
    configMap[keyValue.slice(0, ind)] = keyValue.slice(ind+1);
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

// Resolve paths relative to the directory where npm command was invoked (or process cwd if run directly)
const workingDir = process.env.INIT_CWD || process.cwd();
h5pFilePath = path.resolve(workingDir, h5pFilePath);
outputDir = path.resolve(workingDir, outputDir);

if (componentsFilePath) {
  componentsFilePath = path.resolve(workingDir, componentsFilePath);
}

// Main conversion function
(async () => {
  try {
    console.log(
      chalk.blue(
        new Date().toLocaleString() + " - Starting H5P to SCORM conversion"
      )
    );

    // Create temp directory
    const tempPrefix = path.join(os.tmpdir(), "scorm-h5p-");
    const tempDir = await fs.mkdtemp(tempPrefix);

    // Get file size before conversion
    const stats = await fs.stat(h5pFilePath);
    const fileSizeFormatted = filesize(stats.size);

    // Check if outputDir is actually a filename (not a directory)
    let finalOutputDir = outputDir;
    let desiredOutputFilename = undefined;

    try {
      const outputStats = await fs.stat(outputDir);
      if (!outputStats.isDirectory()) {
        // outputDir exists but is a file, treat as desired filename
        desiredOutputFilename = path.basename(outputDir);
        finalOutputDir = path.dirname(outputDir);
      }
    } catch (error) {
      // outputDir doesn't exist - check if it looks like a filename
      const basename = path.basename(outputDir);
      // If basename has an extension (contains a dot), treat as filename
      if (basename.includes(".")) {
        desiredOutputFilename = basename;
        finalOutputDir = path.dirname(outputDir);
      } else {
        // No extension, treat as directory
        finalOutputDir = outputDir;
      }
    }

    // Perform conversion
    const result = await convertH5pToScorm(
      h5pFilePath,
      finalOutputDir,
      tempDir,
      masteryScore,
      componentsFilePath,
      desiredOutputFilename,
      configMap
    );

    const outputPath = path.join(finalOutputDir, result.filename);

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
