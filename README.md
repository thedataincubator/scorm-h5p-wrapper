# scorm-h5p-wrapper

This utility allows you to package H5P files into SCORM files.

## Advantages of packaging H5P content into SCORM

(in comparison to embedding from external sites or using the built-in H5P module of your LMS)

* You can use H5P in any LMS that supports SCORM.
* Scores are reported to the LMS through SCORM.
* You don't have to rely on external sites (privacy concerns, availability).
* You can use H5P content types which are not available in your LMS.
* Your content will never change, so updates to the H5P core or libraries won't affect it.

## Disadvantages of packing H5P content into SCORM

* Users don't benefit from caching H5P library files across content. This means that all JavaScript, HTML and CSS files have to be downloaded for each package. If the LMS server is a bit slow, this can lead to noticeable delays in loading the content.
* You can't use the H5P Editor in your LMS to quickly change the content. You have to store your H5P files in a separate place and edit your content on H5P.org or on another CMS that supports H5P (like a local Drupal or WordPress installation).
* You don't benefit from updates to H5P libraries or the core.
* The packages are a bit bigger as they include the h5p-standalone library.

As a conclusion, you should only package H5P into SCORM if there are compelling reasons to do so and if you know what you are doing! If you have  administrative rights on your LMS and there is a H5P module for it, you should certainly install this module and upload your content the regular way.

## Installation

* It's a NodeJS application, so get NodeJS and NPM for your system.
* Clone this repository
* ``npm install``

After installation, you can run the converter using `npx scorm-h5p-wrapper` or install globally with `npm install -g` to use `scorm-h5p-wrapper` directly.

## Usage

### Command-Line Usage

#### Basic Usage
```bash
scorm-h5p-wrapper <h5p-file-path>
```

#### Examples

**Simple conversion:**
```bash
scorm-h5p-wrapper myfile.h5p
```

**With custom output directory:**
```bash
scorm-h5p-wrapper myfile.h5p -o ./my-scorm-files
```

**With custom output filename:**
```bash
scorm-h5p-wrapper myfile.h5p -o ./output.zip
```

**With custom output filename and path:**
```bash
scorm-h5p-wrapper myfile.h5p -o ./custom-folder/mypackage.zip
```

**With mastery score:**
```bash
scorm-h5p-wrapper myfile.h5p -m 80
```

**With components file (skinny content + components):**
```bash
scorm-h5p-wrapper skinny-content.h5p -c components.h5p -o ./my-scorm-files
```

**Show help:**
```bash
scorm-h5p-wrapper --help
```

#### CLI Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--output <path>` | `-o` | Output directory or filename for SCORM package. Can be a directory (file will use input name with .zip extension) or a full file path (including custom filename). | `.` (current directory) |
| `--mastery <score>` | `-m` | Mastery score for SCORM | undefined |
| `--components <file>` | `-c` | Path to H5P file containing components to merge into workspace | undefined |
| `--config <key>=<value>` |   | Key value pairs inserted into the configMap object in index.html | empty |
| `--help` | `-h` | Show help message | N/A |

### Programmatic Usage

The converter module can also be imported and used in other Node.js code:

```javascript
const { convertH5pToScorm } = require('./src/converter');

const result = await convertH5pToScorm(
  'path/to/file.h5p',
  'output/directory',
  'temp/directory',
  80,  // mastery score (optional)
  'path/to/components.h5p'  // components file (optional)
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

### Cleanup

The CLI creates temporary directories in the system temp directory that contain extracted H5P contents. These are cleaned up automatically after conversion.
