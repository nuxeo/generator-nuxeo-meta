/*eslint camelcase:0*/
const path = require('path');

const errors = {
  package: 'Value must contain at least one "." char and no special chars.',
  artifact: 'Value can\'t be empty and must only contain alphanumeric chars and dashes.',
  parent_artifact: 'Value must only contain alphanumeric chars and dashes.',
  required: 'Value can\'t be empty.',
  only_chars: 'Value must only contain alphanumeric chars.',
  className: 'Class name must be in mixed case with the first letter of each internal word capitalized.',
  qualified_className: 'Qualified class name should looks like to: org.bigcorps.class.MyClass.',
  version_snapshot: 'Version must match pattern (X.)Y.Z-SNAPSHOT (X, Y and Z being numbers)',
  version: 'Version must match pattern (X.)Y.Z(-QUALIFIER) (X, Y and Z being numbers)',
  package_name: 'Value must only contain letters, numbers, spaces or dashes.',
  route: 'Value must only contain alphanumeric chars and dashes.',
  config_package_name: 'Name must be kebab-case (letters, digits and single dashes, starting with a letter), at most 128 characters, and not a name Nuxeo Agentic UI itself uses (defaults, nuxeo-agentic-ui) or Windows reserves (con, nul, com1...).',
  config_owner: 'Owner prefix must be lower-case letters and digits, starting with a letter.'
};

// Package names the Agentic UI configuration generator refuses: Satori's own, and Windows device names.
const CONFIG_RESERVED = ['defaults', 'nuxeo-agentic-ui', 'con', 'prn', 'aux', 'nul',
  'com1', 'com2', 'com3', 'com4', 'com5', 'com6', 'com7', 'com8', 'com9',
  'lpt1', 'lpt2', 'lpt3', 'lpt4', 'lpt5', 'lpt6', 'lpt7', 'lpt8', 'lpt9'];

const validators = {
  package: function (value) {
    return value.split('.').length > 1 && !value.match(/\.{2,}/) && !value.match(/^\./) && !value.match(/\.$/) && !value.match(/[^\w.]/);
  },
  parent_artifact: function (value) {
    const v = value && value.trim() || false;
    return !v || !value.match(/[^\w-]/);
  },
  artifact: function (value) {
    return value && value.length > 0 && !value.match(/[^\w-]/);
  },
  required: function (value) {
    return value && value.length > 0;
  },
  className: function (value) {
    return value.length > 1 && value.match(/^[A-Z]/) !== null && !value.match(/[^\w]/);
  },
  qualified_className: function (value) {
    const lastDot = value.lastIndexOf('.');
    const packageName = value.substring(0, lastDot);
    const className = value.substring(lastDot + 1);
    return this.package(packageName) && this.className(className);
  },
  version: function (value) {
    return value && value.length > 1 && value.match(/^(\d+\.)?(\d+\.)(\*|\d+)(-\w+)?$/);
  },
  version_snapshot: function (value) {
    return value && value.length > 1 && value.match(/^(\d+\.)?(\d+\.)(\*|\d+)-SNAPSHOT$/);
  },
  package_name: function (value) {
    return value.length > 0 && !value.match(/[^\d\w-\s]/);
  },
  route: function (value) {
    return this.parent_artifact(value);
  },
  only_chars: function (value) {
    const v = value && value.trim() || false;
    return v && !value.match(/[^\w]/);
  },
  only_numbers: function (value) {
    return value && value.match(/^\d+$/);
  },
  config_package_name: function (value) {
    return value && value.length <= 128 && /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(value) &&
      CONFIG_RESERVED.indexOf(value) === -1;
  },
  config_owner: function (value) {
    return value && /^[a-z][a-z0-9]*$/.test(value);
  }
};

const filters = {
  package: function (answer) {
    return answer.trim().replace(/\s+/g, '.').toLowerCase();
  },
  package_name: function (answer) {
    return answer.trim().replace(/\s+/g, ' ').toLowerCase();
  },
  action_bean: function (answer) {
    return answer.trim().replace(/[Aa]ctions?[Bb]eans?$/, '');
  }
};

const skips = {
  not_empty_project: function (type) {
    const pom = path.join(this._getBaseFolderName(type), 'pom.xml');
    return this.fs.exists(pom);
  }
};

const nuxeo_version = (function () {
  const targetPlatforms = global.NUXEO_VERSIONS || {};

  function cleanName(name) {
    const txt = name || '';
    return txt.replace(/\s+?\(.+\)/g, '');
  }

  return {
    choices: targetPlatforms.choices,
    default: targetPlatforms.default,
    default_distribution: cleanName(targetPlatforms.default),
    filter: cleanName
  };
})();

const studio_package = (function () {
  return {
    when: () => {
      return this._config.get('studio:symbolicname') || false;
    },
    default: () => {
      return this._config.get('studio:symbolicname');
    }
  };
})();

module.exports = (function () {
  const obj = {
    validators: {},
    filters,
    nuxeo_version,
    studio_package,
    skips,
    rootGenerator: () => {
      return global._options.env._rootGenerator;
    }
  };

  // Loop over each validators to bind his error message
  Object.keys(validators).forEach(function (validator) {
    obj.validators[validator] = function (value) {
      return !validators[validator](value) ? errors[validator] || 'Wrong value.' : true;
    };
  });

  return obj;
})();
