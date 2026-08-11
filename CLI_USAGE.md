# CLI Usage Guide

## Overview

The conversion logic has been refactored into a standalone module (`src/converter.js`) that can be used programmatically or via the command-line interface (`src/cli.js`).

## Files Changed/Created

### New Files
- **`src/converter.js`** - Core conversion logic extracted into a reusable module
- **`src/cli.js`** - Command-line interface for converting H5P files to SCORM

### Modified Files
- **`src/index.js`** - Refactored to use the new `convertH5pToScorm` function
- **`package.json`** - Added `convert` npm script

## Command-Line Usage

### Basic Usage
```bash
node src/cli.js <h5p-file-path>
```

### With npm script
```bash
npm run convert <h5p-file-path>
```

### Examples

**Simple conversion:**
```bash
node src/cli.js myfile.h5p
```

**With custom output directory:**
```bash
node src/cli.js myfile.h5p -o ./my-scorm-files
```

**With mastery score:**
```bash
node src/cli.js myfile.h5p -m 80
```

**With all options:**
```bash
node src/cli.js myfile.h5p --output ./output --temp ./workspace --mastery 80
```

**Show help:**
```bash
node src/cli.js --help
```

### CLI Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--output <dir>` | `-o` | Output directory for SCORM file | `.` (current directory) |
| `--temp <dir>` | `-t` | Temporary directory for workspace | `./temp` |
| `--mastery <score>` | `-m` | Mastery score for SCORM | undefined |
| `--help` | `-h` | Show help message | N/A |

## Programmatic Usage

The converter module can also be imported and used in other Node.js code:

```javascript
const { convertH5pToScorm } = require('./src/converter');

const result = await convertH5pToScorm(
  'path/to/file.h5p',
  'output/directory',
  'temp/directory',
  80  // mastery score (optional)
);

console.log(result);
// Output:
// {
//   filename: 'scorm_1234567890.zip',
//   contentType: 'h5p-type-1.0',
//   contentTypeMachineName: 'h5p-type',
//   contentTypeVersion: '1.0'
// }
```

## Comparison: CLI vs Web Server

| Feature | CLI | Web Server |
|---------|-----|-----------|
| Run without server | ✅ Yes | ❌ No |
| Batch processing | ✅ Scriptable | ❌ Single file at a time |
| Statistics logging | ❌ No | ✅ Yes (optional) |
| Web UI | ❌ No | ✅ Yes |

## Cleanup

The CLI creates temporary directories (`./temp` by default) that contain extracted H5P contents. These are cleaned up automatically after conversion.

If you want to use different directories or need to preserve temporary files for debugging, use the `--temp` option:

```bash
node src/cli.js myfile.h5p -t ./debug-temp
```
