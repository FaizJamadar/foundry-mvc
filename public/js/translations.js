// All translatable UI strings and stage content
const translations = {
  en: {
    // Navbar
    brand: '🏭 Foundry Guide',
    nav_parts: 'Parts',
    nav_inventory: 'Inventory',

    // Home
    home_title: 'Select a Part',
    home_subtitle: 'Scan a QR code or tap a part below to begin',
    scan_banner: 'Scan QR Code',
    or_select: '— or select manually —',

    // Product
    back: '← Back',
    process_stages: 'Process Stages',
    steps: 'steps',
    btn_start: '▶ Start Work Session',
    btn_qr: '📷 View QR Code',

    // Session
    step_of: 'of',
    step_label: 'Step',
    temp_target: '🌡️ Temperature Target',
    temp_check: 'Check temperature before proceeding',
    est_time: 'Estimated time:',
    min: 'min',
    btn_done_suffix: '— Done',
    job_complete: 'Job Complete!',
    all_stages_done: 'All stages done.',
    btn_new_part: 'Start New Part',
    confirm_stage: 'Mark as complete?',

    // Inventory
    inventory_title: '📦 Inventory',
    low_stock_alert: 'material(s) are LOW — reorder needed!',
    tons: 'tons',
    min_label: 'Min:',
    btn_update: 'Update',
    status_low: '🔴 LOW',
    status_ok: '🟢 OK',

    // QR
    qr_title: 'QR Code',
    qr_subtitle: 'Print and attach to the part bin or mold',
    btn_print: '🖨️ Print QR Code',
    btn_back_parts: '← Back to Parts',

    // Error
    error_title: 'Something went wrong',
    btn_go_home: '← Go Home',

    // Stage names
    stage_names: {
      'Sand Mold Prep': 'Sand Mold Prep',
      'Melting': 'Melting',
      'Pouring': 'Pouring',
      'Cooling': 'Cooling',
      'Shakeout': 'Shakeout',
      'Quality Check': 'Quality Check',
      'Magnesium Treatment': 'Magnesium Treatment',
      'Die Prep': 'Die Prep',
      'Degassing': 'Degassing',
      'Finishing': 'Finishing',
    },

    // Stage instructions
    stage_instructions: {
      'Pack sand mold firmly. Check for cracks or gaps.': 'Pack sand mold firmly. Check for cracks or gaps.',
      'Heat iron in furnace. Wait for full melt.': 'Heat iron in furnace. Wait for full melt.',
      'Pour molten iron slowly into mold. Keep steady.': 'Pour molten iron slowly into mold. Keep steady.',
      'Do NOT touch mold. Let it cool completely.': 'Do NOT touch mold. Let it cool completely.',
      'Break sand mold. Remove casting carefully.': 'Break sand mold. Remove casting carefully.',
      'Inspect for cracks, holes, or rough edges.': 'Inspect for cracks, holes, or rough edges.',
      'Add magnesium alloy to ladle before pouring.': 'Add magnesium alloy to ladle before pouring.',
      'Clean and coat die with release agent.': 'Clean and coat die with release agent.',
      'Heat aluminum in furnace until fully liquid.': 'Heat aluminum in furnace until fully liquid.',
      'Purge molten aluminum with nitrogen gas.': 'Purge molten aluminum with nitrogen gas.',
      'Pour carefully into die. Avoid splashing.': 'Pour carefully into die. Avoid splashing.',
      'Allow to cool. Apply water mist if needed.': 'Allow to cool. Apply water mist if needed.',
      'Inspect for porosity and surface defects.': 'Inspect for porosity and surface defects.',
      'Heat bronze in crucible furnace.': 'Heat bronze in crucible furnace.',
      'Pour molten bronze into mold steadily.': 'Pour molten bronze into mold steadily.',
      'Let cool naturally. Do not rush.': 'Let cool naturally. Do not rush.',
      'Remove gates and risers. Sand smooth.': 'Remove gates and risers. Sand smooth.',
      'Check dimensions and surface finish.': 'Check dimensions and surface finish.',
    },

    // Voice alerts
    voice_temp_alert: (stage) => `Attention: ${stage}. Check temperature before proceeding.`,
    voice_complete: (part) => `${part} is complete. Well done!`,
  },

  mr: {
    // Navbar
    brand: '🏭 फाउंड्री मार्गदर्शक',
    nav_parts: 'भाग',
    nav_inventory: 'साठा',

    // Home
    home_title: 'भाग निवडा',
    home_subtitle: 'QR कोड स्कॅन करा किंवा खालील भागावर टॅप करा',
    scan_banner: 'QR कोड स्कॅन करा',
    or_select: '— किंवा खाली निवडा —',

    // Product
    back: '← मागे',
    process_stages: 'प्रक्रिया टप्पे',
    steps: 'पायऱ्या',
    btn_start: '▶ काम सुरू करा',
    btn_qr: '📷 QR कोड पहा',

    // Session
    step_of: 'पैकी',
    step_label: 'पायरी',
    temp_target: '🌡️ तापमान लक्ष्य',
    temp_check: 'पुढे जाण्यापूर्वी तापमान तपासा',
    est_time: 'अंदाजे वेळ:',
    min: 'मिनिट',
    btn_done_suffix: '— झाले',
    job_complete: 'काम पूर्ण झाले!',
    all_stages_done: 'सर्व टप्पे पूर्ण झाले.',
    btn_new_part: 'नवीन भाग सुरू करा',
    confirm_stage: 'हा टप्पा पूर्ण म्हणून चिन्हांकित करायचा का?',

    // Inventory
    inventory_title: '📦 साठा',
    low_stock_alert: 'साहित्य कमी आहे — पुनर्ऑर्डर आवश्यक!',
    tons: 'टन',
    min_label: 'किमान:',
    btn_update: 'अपडेट करा',
    status_low: '🔴 कमी',
    status_ok: '🟢 ठीक',

    // QR
    qr_title: 'QR कोड',
    qr_subtitle: 'प्रिंट करा आणि भागाच्या डब्यावर किंवा साच्यावर लावा',
    btn_print: '🖨️ QR कोड प्रिंट करा',
    btn_back_parts: '← भागांकडे परत',

    // Error
    error_title: 'काहीतरी चुकले',
    btn_go_home: '← मुख्यपृष्ठावर जा',

    // Stage names
    stage_names: {
      'Sand Mold Prep': 'वाळू साचा तयारी',
      'Melting': 'वितळवणे',
      'Pouring': 'ओतणे',
      'Cooling': 'थंड करणे',
      'Shakeout': 'साचा काढणे',
      'Quality Check': 'गुणवत्ता तपासणी',
      'Magnesium Treatment': 'मॅग्नेशियम प्रक्रिया',
      'Die Prep': 'डाय तयारी',
      'Degassing': 'वायू काढणे',
      'Finishing': 'परिष्करण',
    },

    // Stage instructions
    stage_instructions: {
      'Pack sand mold firmly. Check for cracks or gaps.': 'वाळू साचा घट्ट भरा. तडे किंवा फटी तपासा.',
      'Heat iron in furnace. Wait for full melt.': 'भट्टीत लोखंड गरम करा. पूर्ण वितळेपर्यंत थांबा.',
      'Pour molten iron slowly into mold. Keep steady.': 'वितळलेले लोखंड हळूहळू साच्यात ओता. स्थिर ठेवा.',
      'Do NOT touch mold. Let it cool completely.': 'साच्याला हात लावू नका. पूर्णपणे थंड होऊ द्या.',
      'Break sand mold. Remove casting carefully.': 'वाळू साचा तोडा. कास्टिंग काळजीपूर्वक काढा.',
      'Inspect for cracks, holes, or rough edges.': 'तडे, छिद्रे किंवा खडबडीत कडा तपासा.',
      'Add magnesium alloy to ladle before pouring.': 'ओतण्यापूर्वी लाडूमध्ये मॅग्नेशियम मिश्रधातू घाला.',
      'Clean and coat die with release agent.': 'डाय स्वच्छ करा आणि रिलीज एजंट लावा.',
      'Heat aluminum in furnace until fully liquid.': 'भट्टीत अॅल्युमिनियम पूर्णपणे द्रव होईपर्यंत गरम करा.',
      'Purge molten aluminum with nitrogen gas.': 'वितळलेल्या अॅल्युमिनियममधून नायट्रोजन वायू सोडा.',
      'Pour carefully into die. Avoid splashing.': 'डाय मध्ये काळजीपूर्वक ओता. उडणे टाळा.',
      'Allow to cool. Apply water mist if needed.': 'थंड होऊ द्या. आवश्यक असल्यास पाण्याचा फवारा मारा.',
      'Inspect for porosity and surface defects.': 'छिद्रे आणि पृष्ठभागावरील दोष तपासा.',
      'Heat bronze in crucible furnace.': 'क्रुसिबल भट्टीत कांस्य गरम करा.',
      'Pour molten bronze into mold steadily.': 'वितळलेले कांस्य साच्यात स्थिरपणे ओता.',
      'Let cool naturally. Do not rush.': 'नैसर्गिकरित्या थंड होऊ द्या. घाई करू नका.',
      'Remove gates and risers. Sand smooth.': 'गेट्स आणि रायझर काढा. वाळूने गुळगुळीत करा.',
      'Check dimensions and surface finish.': 'मोजमाप आणि पृष्ठभाग परिष्करण तपासा.',
    },

    // Voice alerts
    voice_temp_alert: (stage) => `लक्ष द्या: ${stage}. पुढे जाण्यापूर्वी तापमान तपासा.`,
    voice_complete: (part) => `${part} पूर्ण झाले. शाब्बास!`,
  }
};

if (typeof module !== 'undefined') module.exports = translations;
