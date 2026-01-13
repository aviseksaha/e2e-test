const OR = {
  addComponent: '[data-testid^="add component"]',
  addPolicyComponentText: 'Add policy component',
  nameInput: '[data-testid="name"] input',
  inputByTestId: (testId) => `div[data-testid="${testId}"] input`,
  policyComponentTypeDropdown: 'div[data-testid="type"]',
  dropdownTrigger: 'div[class*="_dropdown_"]',
  dropdownOptions: 'div[class*="_popover_"][class*="_dropdownOptions_"]',
  dropdownOptionLabel: 'div[class*="_option_"] span[class*="_label_"]',
  inputToDropdown: 'input[class*="_input_"][class*="_onDarkBackground_"]',
  addButton: '[data-testid^="add-"]',
  welcomeText: 'div[class^="_welcomeText_"]',
  managementMenu: 'span[title="Management"]',
  subMenuItems: 'div[class*="_subMenuItem_"]',
  table: 'table',
  searchInput: 'input[class*="_searchInput_"]',
  filterText: 'span[class*="_filterText_"]',
  applyFilterButton: 'button[class*="_button_"]',
  header: 'h1',
  activeTab: (action) => `div[class*="_tabsHeaderItem"]:contains("${action}")`,
  sectionContainer: 'div[class*="_header_"]',
  buttonSelector: 'button',
  inputText: 'input[type="text"][class*="_input_"]',
  tableRowChevron: 'tbody tr svg[data-icon="angle-down"]',
  apiManagedConfig: '**/policies/components/managed-config/**',
  controlHolder: 'div[class*="_controlHolder_"]',
  wifiSSIDInput: '[data-testid="deviceConnectivityManagement.wifiRoamingPolicy.wifiRoamingSettings.0.wifiSsid"] input',
  screenBrightnessDropdown: 'div[data-testid="displaySettings.screenBrightnessSettings.screenBrightnessMode"] div[class*="_dropdown_"]',
  screenBrightnessSlider: 'input[type="range"]._control_1k5ay_5',
  launcherCheckboxLabel: 'div[class*="_checkbox_"]',
  launcher:'Launcher',
  launcherOptionText: 'Replace home screen with a launcher only displaying configured applications',
  
  deviceInsightsTimeIntervalDropdown: 'span:contains("Device Insights Time Interval") + div',
  apnInput: '[data-testid="apnPolicy.apnSettings.0.apn"] input',
  apnDisplayNameInput: '[data-testid="apnPolicy.apnSettings.0.displayName"] input',
  bluetoothCheckbox: '[data-testid="bluetoothContactSharingDisabled"]',
  accountTypesInput: '[data-testid="accountTypesWithManagementDisabled"]',
  wifiSSID: '[data-testid="deviceConnectivityManagement.wifiRoamingPolicy.wifiRoamingSettings.0.wifiSsid"]',
  apiFilterResults: '/api/platform/0/v1/teams/clr05408s000r22oea02aejbe/policies/components**',
  div: 'div',
  checkboxParent: 'div[class*="_checkbox_"], span[class*="_clickHolder_"]',
  checkedIcon: 'svg[class*="_checked_"]',
  readonlySpan: 'span[class^="_readonly_"]',
  receiverActivity: 'persistentPreferredActivities.0.receiverActivity',
  actions: 'persistentPreferredActivities.0.actions',
  categories: 'persistentPreferredActivities.0.categories',
  enableBluetooth: 'bluetoothContactSharingDisabled',
  vpnExemption: 'allowEmmCompanionVpnExemption',
  backArrow: 'span[class*="_backArrow_"]',
  kioskCustomLauncherEnabled: 'kioskCustomLauncherEnabled',
  spanLabel: 'span[class*="_label_"]',
  preserveSystemApps: "preserveSystemApps",
  oneTimeUse: "oneTimeUse",
  allowMobileDataForEnrollment: 'allowMobileDataForEnrollment',
  setExpiration: 'setExpiration',
  emailInput: 'input[type="email"]',
  passwordInput: 'input[type="password"]',
  loginButton: 'button[type="submit"]',
  pageHeader: "h1",
  textInput: 'input[type="text"]',

  // Policy specific
  addPolicyButton: 'button[data-testid="add policy-undefined-undefined"]',
  policyNameInput: 'input[type="text"]',

  // Navigation
  mainMenu: (menu) => `span[title="${menu}"]`,
  subMenuContainer: 'div[class*="_subMenuItem_"]',
  optionButton: (option) => `button[title="${option}"]`,
  tabHeader: 'div[class*="tabsHeader"]',
  dropdown: 'div[class*="_dropdown_"]',

  // Components verification
  componentsButton: 'button[title="Components"]',
  componentContainer: (componentName) =>
  `div[data-testid="${componentName}Component"]`,
  selectedLabelSpan: 'span[class*="_selectedLabel_"]',

  outlet: 'stayOnPluggedModes',
  enterpriseGoogle: 'enterpriseGoogleToS',
  inputField: (fieldname) => `div[data-testid*="${fieldname}"] input`,
  // ---------- Dropdown Locators ----------
  dropdownSiblingDiv: 'div', // The div next to the label span
  dropdownOption: 'span',    // Dropdown option span elements

  // ---------- Input Field Locators ----------
  controlHolderDiv: 'div[class*="_controlHolder_"]',
  inputFieldName: 'input',

  // ---------- Email Verification Locators ----------
  mailServerURL: 'http://localhost:1080/',
  emailListLink: 'ul.email-list li.email-item a.email-item-link',
  mailIframe: 'iframe.preview-iframe.panel-html',
};

export default OR;