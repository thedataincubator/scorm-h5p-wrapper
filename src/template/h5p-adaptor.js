var scorm = pipwerks.SCORM;

const COMPLETED = "http://adlnet.gov/expapi/verbs/completed";

function init() {
  scorm.init();
}

function set(param, value) {
  scorm.set(param, value);
}

function get(param) {
  scorm.get(param);
}

function end() {
  scorm.quit();
}

window.onload = function () {
  init();
}

window.onunload = function () {
  end();
}

var onCompleted = function (result) {
  var masteryScore;
  var cmiscore;
  if (scorm.version == "2004") {
    masteryScore = scorm.get("cmi.scaled_passing_score");
    cmiscore = (attr) => `cmi.score.${attr}`;
  } else if (scorm.version == "1.2") {
    masteryScore = scorm.get("cmi.student_data.mastery_score") / 100;
    cmiscore = (attr) => `cmi.core.score.${attr}`;
  }

  scorm.set(cmiscore("raw"), result.score.scaled * 100);
  scorm.set(cmiscore("min"), "0");
  scorm.set(cmiscore("max"), "100");
  scorm.set(cmiscore("scaled"), result.score.scaled);

  if (masteryScore === undefined) {
    scorm.status("set", "completed");
  }
  else {
    var passed = result.score.scaled >= masteryScore;
    if (scorm.version == "2004") {
      scorm.status("set", "completed");
      if (passed) {
        scorm.set("cmi.success_status", "passed");
      }
      else {
        scorm.set("cmi.success_status", "failed");
      }
    }
    else if (scorm.version == "1.2") {
      if (passed) {
        scorm.status("set", "passed")
      }
      else {
        scorm.status("set", "failed")
      }
    }
  }

  scorm.save()
}

// Wait for H5P to be defined before registering event listeners
function initializeH5PListeners() {
  if (typeof H5P !== 'undefined' && H5P.externalDispatcher) {
    H5P.externalDispatcher.on('xAPI', function (event) {
      console.log('xAPI event: ' + JSON.stringify(event));
      const statement = event.data.statement;
      if (statement.verb.id === COMPLETED && statement.result) {
        onCompleted(statement.result);
      }
    });
  } else {
    // Retry if H5P is not yet defined
    setTimeout(initializeH5PListeners, 100);
  }
}

// Call this after the H5P instance is created
window.initH5PAdapter = initializeH5PListeners;
