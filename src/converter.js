const chalk = require("chalk");
const creator = require("./creator").default;
const extract = require("extract-zip");
const fs = require("fs-extra");
const path = require("path");

/**
 * Converts an H5P file to a SCORM package
 * @param {string} h5pFilePath - Path to the H5P file
 * @param {string} outputDir - Directory where the SCORM file will be saved
 * @param {string} tempDir - Directory for temporary workspace files
 * @param {string} masteryScore - Mastery score for SCORM (optional)
 * @param {string} componentsFilePath - Path to H5P file containing components (optional)
 * @param {string} desiredOutputFilename - Desired output filename (optional, if not provided uses input filename with .zip extension)
 * @returns {Promise<{filename: string, contentType: string, contentTypeMachineName: string, contentTypeVersion: string}>}
 */
async function convertH5pToScorm(
  h5pFilePath,
  outputDir,
  tempDir,
  masteryScore,
  componentsFilePath,
  desiredOutputFilename,
  configMap
) {
  // Validate input file exists
  if (!(await fs.pathExists(h5pFilePath))) {
    throw new Error(`H5P file not found: ${h5pFilePath}`);
  }

  // Ensure output and temp directories exist
  await fs.ensureDir(outputDir);
  await fs.ensureDir(tempDir);

  const fileName = path.basename(h5pFilePath);
  const workspaceName = path.join(tempDir, fileName);
  const workspaceTempDir = path.join(tempDir, `${fileName}_temp`);

  try {
    // Extract H5P file (ZIP archive)
    await fs.ensureDir(workspaceName);
    await extract(h5pFilePath, { dir: workspaceName });

    // Extract components file if provided
    if (componentsFilePath) {
      if (!(await fs.pathExists(componentsFilePath))) {
        throw new Error(`Components H5P file not found: ${componentsFilePath}`);
      }
      console.log(
        chalk.blue(
          new Date().toLocaleString() +
            ` - Extracting components from: ${componentsFilePath}`
        )
      );
      await extract(componentsFilePath, { dir: workspaceName });
    }

    // Read content type and version from H5P metadata
    let contentType = "unknown";
    let contentTypeMachineName = "unknown";
    let contentTypeVersion = "unknown";

    try {
      const h5pMetadata = await fs.readJSON(path.join(workspaceName, "h5p.json"));
      const mainLibrary = h5pMetadata.preloadedDependencies.find(
        dep => dep.machineName === h5pMetadata.mainLibrary
      );
      if (mainLibrary) {
        contentType = `${mainLibrary.machineName}-${mainLibrary.majorVersion}.${mainLibrary.minorVersion}`;
        contentTypeMachineName = mainLibrary.machineName;
        contentTypeVersion = `${mainLibrary.majorVersion}.${mainLibrary.minorVersion}`;
      }
    } catch (error) {
      console.warn(
        chalk.yellow(
          new Date().toLocaleString() +
            " - Could not read main library of content. Using defaults."
        )
      );
    }

    // Package SCORM
    let filename;
    if (desiredOutputFilename) {
      filename = desiredOutputFilename;
    } else {
      const inputBasename = path.basename(h5pFilePath, path.extname(h5pFilePath));
      filename = `${inputBasename}.zip`;
    }
    try {
      await creator(outputDir, workspaceName, workspaceTempDir, masteryScore, filename, configMap);
    } catch (error) {
      throw new Error(
        `Failed to create SCORM package: ${error.message}`
      );
    }

    return {
      filename,
      contentType,
      contentTypeMachineName,
      contentTypeVersion
    };
  } finally {
    // Cleanup workspace and temp directory
    try {
      await fs.remove(workspaceName);
      await fs.remove(workspaceTempDir);
      await fs.remove(tempDir);
    } catch (error) {
      console.warn(
        chalk.yellow(
          `Failed to cleanup temporary directory: ${error.message}`
        )
      );
    }
  }
}

module.exports = {
  convertH5pToScorm
};
