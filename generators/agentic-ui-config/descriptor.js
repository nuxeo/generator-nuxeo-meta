const helper = require('../../lib/helpers.js');

// A Nuxeo Marketplace package that configures Nuxeo Agentic UI (Satori): a bootstrap fragment (Layer 0) and a
// manifest fragment (Layer 1) contributed to org.nuxeo.agentic.ui.config. Standalone: it ships its own root
// pom.xml with no Nuxeo parent, so `mvn package` needs only Maven Central and no Nuxeo repository credentials.
// Same package as `config-package` in the nuxeo-agentic-ui repository (NXSAT-330, NXCLI-96).
module.exports = {
  depends: 'default',
  autonomous: true,
  description: 'Configuration package for Nuxeo Agentic UI',
  params: [{
    type: 'input',
    name: 'package',
    message: 'Maven Group id:',
    store: true,
    validate: helper.validators.package
  }, {
    type: 'input',
    name: 'artifact',
    message: 'Artifact id:',
    default: function() {
      return global._options.dirname;
    },
    validate: helper.validators.artifact
  }, {
    type: 'input',
    name: 'name',
    message: 'Marketplace package name (kebab-case, e.g. acme-config):',
    validate: helper.validators.config_package_name
  }, {
    type: 'input',
    name: 'owner',
    message: 'Owner prefix for the Nuxeo component, <owner>.config.<name> (e.g. acme):',
    validate: helper.validators.config_owner
  }, {
    type: 'input',
    name: 'title',
    message: 'Title (Marketplace title and application title):',
    default: function(answers) {
      return answers.name.split('-').map(function(w) {
        return w.charAt(0).toUpperCase() + w.slice(1);
      }).join(' ');
    },
    validate: helper.validators.required
  }, {
    type: 'input',
    name: 'vendor',
    message: 'Vendor:',
    default: function(answers) {
      return answers.title;
    }
  }, {
    type: 'input',
    name: 'version',
    message: 'Package version:',
    default: '1.0.0',
    validate: helper.validators.version
  }, {
    type: 'input',
    name: 'min_version',
    message: 'Minimum nuxeo-agentic-ui version the package requires:',
    default: '2026.0.2',
    validate: helper.validators.version
  }, {
    type: 'confirm',
    name: 'presales',
    message: 'Add a presales block (preset switching and one example preset)?',
    default: false
  }],
  'templates-ignore': [/\.schema\.json$/]
};
