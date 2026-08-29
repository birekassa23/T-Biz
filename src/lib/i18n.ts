import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: {
    translation: {
      // App
      appName: 'T-Biz',
      multiInstitutionManager: 'Multi-Institution Manager',

      // Auth
      login: 'Login',
      logout: 'Logout',
      username: 'Username',
      home: 'Home',
      schools: 'Schools',
      welcomeBack: 'Welcome back',
      recordEarnings: 'Record today\'s earnings',
      viewMaterials: 'View available materials',
      noEmployeeLinked: 'No employee record linked to your account. Contact the owner.',
      optional: 'optional',
      thisMonth: 'This Month',
      savedSuccess: 'Saved successfully!',
      noIncomeYet: 'No income recorded this month yet',
      multiInstitutionManager: 'Multi-Institution Manager',
      profileNotFound: 'Profile not found. Contact the owner.',
      schoolDashboard: 'School Dashboard',
      salonDashboard: 'My Dashboard',
      totalStudents: 'Total Active',
      overdue: 'Overdue',
      overdueDesc: 'Students who have not paid this month',
      modules: 'Modules',
      quickActions: 'Quick Actions',
      totalIncome: 'Total Income',
      todayEarnings: 'Today\'s Earnings',
      itemsLowStock: 'items low on stock',
      checkStock: 'Tap to view stock items',
      recentIncome: 'Recent Income',
      addNew: 'Add New',
      recentActivity: 'Recent Activity',
      viewAll: 'View All',
      school: 'School',
      todayDailyIncome: 'Today Daily Income',
      studentSubtitle: 'Computer · Music · Overdue',
      salonSubtitle: 'Employees · Income · Stock',
      musicSubtitle: 'Keyboard · Guitar · Kirar',
      stockManagement: 'Stock Management',
      stockManagementDesc: 'Can add, edit and delete stock items',
      granted: 'Granted',
      notGranted: 'Not Granted',
      confirmDelete: 'Delete',
      schoolHistory: 'School Payment History',
      salonHistory: 'Salon Income History',
      allMonths: 'All Months',
      allCourses: 'All Courses',
      payments: 'payments',
      entries: 'entries',
      current: 'Current',
      for: 'for',
      materialsUsed: 'materials used',
      email: 'Email',
      password: 'Password',
      loginError: 'Invalid email or password',
      profileNotFound: 'Profile not found. Contact admin.',

      // Navigation
      dashboard: 'Dashboard',
      computerSchool: 'Computer School',
      basicComputer: 'Basic Computer',
      musicSchool: 'Music School',
      beautySalon: 'Beauty Salon',

      // School — Students
      students: 'Students',
      registerStudent: 'Register Student',
      register: 'Register',
      addFirstStudent: 'Add your first student',
      fullName: 'Full Name',
      phone: 'Phone',
      course: 'Course',
      instrument: 'Instrument',
      duration: 'Duration',
      months: 'Months',
      oneYear: '1 Year (12 Months)',
      totalFee: 'Total Fee (ETB)',
      monthlyFee: 'Monthly Fee (ETB)',
      enrolledDate: 'Enrolled Date',
      required: 'This field is required',
      computer: 'Computer',
      keyboard: 'Keyboard',
      guitar: 'Guitar',
      kirar: 'Kirar',

      // School — Payments
      payments: 'Payments',
      recordPayment: 'Record Payment',
      amount: 'Amount',
      paymentDate: 'Payment Date',
      monthPaidFor: 'Month Paid For',
      overdueStudents: 'Overdue Students',
      paymentHistory: 'Payment History',
      noPayments: 'No payments recorded yet',
      paymentUpToDate: 'Payment up to date',
      daysOverdue: 'days overdue',
      lastPayment: 'Last Payment',
      allUpToDate: 'All students are up to date!',

      // Salon — Employees
      employees: 'Employees',
      addEmployee: 'Add Employee',
      hireDate: 'Hire Date',
      employeeLinkedInfo: 'To give this employee app access, go to Supabase → Authentication → Invite User, then link their employee_id in profiles.',

      // Salon — Income
      dailyIncome: 'Daily Income',
      writeDailyIncome: 'Write Daily Income',
      incomeReport: 'Income Report',
      thisMonth: 'This Month',
      grandTotal: 'Grand Total',
      todayIncome: "Today's Income",
      noIncomeYet: 'No income recorded this month yet',

      // Salon — Stock
      stock: 'Stock',
      addStock: 'Add Stock Item',
      stockName: 'Item Name',
      quantity: 'Quantity',
      unit: 'Unit',
      lowStock: 'Low Stock',
      threshold: 'Low Stock Alert Threshold',
      thresholdHint: 'Show warning when quantity drops below this',

      // Used materials
      usedMaterials: 'Used Materials / Sold Items',
      addMaterial: 'Add Item',
      noMaterialsAdded: 'No materials added — tap "Add Item" to record what was used',
      selectItem: '— Select stock item —',

      // Actions
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      search: 'Search...',
      add: 'Add',
      back: 'Back',
      viewAll: 'View All',
      confirm: 'Confirm',

      // Status
      active: 'Active',
      inactive: 'Inactive',
      today: 'Today',
      total: 'Total',
      notes: 'Notes',
      optional: 'optional',

      // Feedback
      noData: 'No data found',
      loading: 'Loading...',
      errorOccurred: 'An error occurred',
      savedSuccess: 'Saved successfully!',
      addedSuccess: 'Added successfully!',
      updatedSuccess: 'Updated successfully!',
      deletedSuccess: 'Deleted successfully!',
      confirmDelete: 'Are you sure you want to delete',
      tryAgain: 'Try Again',
      entries: 'entries',

      // Dashboard stats
      overdueAlert: 'student(s) have not paid in over 30 days.',
      viewList: 'View list →',
      modules: 'Modules',
      studentSubtitle: 'Students · Payments · Overdue',
      musicSubtitle: 'Keyboard · Guitar · Kirar',
      salonSubtitle: 'Employees · Income · Stock',
      recordEarnings: 'Record today\'s earnings',
      viewMaterials: 'View available materials',
      welcomeBack: 'Welcome',

      // No linked employee
      noEmployeeLinked: 'No employee account linked. Contact your manager.',

      // School page labels
      inactive_label: 'Inactive',
      since: 'Since',
      forMonth: 'For:',
      paid: 'Paid:',
    }
  },
  am: {
    translation: {
      // App
      appName: 'ቲ-ቢዝ',
      multiInstitutionManager: 'የብዙ ተቋም አስተዳዳሪ',

      // Auth
      login: 'ግባ',
      logout: 'ውጣ',
      username: 'የተጠቃሚ ስም',
      home: 'መነሻ',
      schools: 'ትምህርት ቤቶች',
      welcomeBack: 'እንኳን ደህና መጡ',
      recordEarnings: 'የዛሬ ገቢ ይመዝግቡ',
      viewMaterials: 'የሚገኙ ዕቃዎች ይመልከቱ',
      noEmployeeLinked: 'ከሂሳብዎ ጋር የሰራተኛ መዝገብ አልተያያዘም። ባለቤቱን ያነጋግሩ።',
      optional: 'አማራጭ',
      thisMonth: 'ይህ ወር',
      savedSuccess: 'በተሳካ ሁኔታ ተቀምጧል!',
      noIncomeYet: 'ለዚህ ወር ምንም ገቢ አልተመዘገበም',
      multiInstitutionManager: 'ባለ ብዙ ተቋም አስተዳዳሪ',
      profileNotFound: 'መገለጫ አልተገኘም። ባለቤቱን ያነጋግሩ።',
      schoolDashboard: 'የትምህርት ቤት ዳሽቦርድ',
      salonDashboard: 'የኔ ዳሽቦርድ',
      totalStudents: 'ጠቅላላ ንቁ',
      overdue: 'ዘግይቶ ያልከፈሉ',
      overdueDesc: 'በዚህ ወር ያልከፈሉ ተማሪዎች',
      modules: 'ሞዱሎች',
      quickActions: 'ፈጣን ተግባራት',
      totalIncome: 'ጠቅላላ ገቢ',
      todayEarnings: 'የዛሬ ገቢ',
      itemsLowStock: 'ዕቃዎች አነስተኛ ክምችት አላቸው',
      checkStock: 'ለማየት ይጫኑ',
      recentIncome: 'የቅርብ ጊዜ ገቢ',
      addNew: 'አዲስ ጨምር',
      recentActivity: 'የቅርብ ጊዜ እንቅስቃሴ',
      viewAll: 'ሁሉንም ይመልከቱ',
      school: 'ትምህርት ቤት',
      todayDailyIncome: 'የዛሬ ዕለታዊ ገቢ',
      studentSubtitle: 'ኮምፒዩተር · ሙዚቃ · ዘግይቶ ያልከፈሉ',
      salonSubtitle: 'ሰራተኞች · ገቢ · ክምችት',
      musicSubtitle: 'ኪቦርድ · ጊታር · ክራር',
      stockManagement: 'ክምችት አስተዳደር',
      stockManagementDesc: 'ዕቃ መጨመር፣ ማርትዕ እና መሰረዝ ይችላል',
      granted: 'ተፈቅዷል',
      notGranted: 'አልተፈቀደም',
      confirmDelete: 'ሰርዝ',
      schoolHistory: 'የትምህርት ቤት ክፍያ ታሪክ',
      salonHistory: 'የሳሎን ገቢ ታሪክ',
      allMonths: 'ሁሉም ወሮች',
      allCourses: 'ሁሉም ኮርሶች',
      payments: 'ክፍያዎች',
      entries: 'ግቤቶች',
      current: 'አሁን',
      for: 'ለ',
      materialsUsed: 'ጥቅም ላይ የዋሉ ዕቃዎች',
      email: 'ኢሜይል',
      password: 'የምስጢር ቃል',
      loginError: 'ኢሜይል ወይም የምስጢር ቃሉ ትክክል አይደለም',
      profileNotFound: 'መገለጫ አልተገኘም። አስተዳዳሪን ያነጋግሩ።',

      // Navigation
      dashboard: 'ዳሽቦርድ',
      computerSchool: 'የኮምፒዩተር ትምህርት ቤት',
      musicSchool: 'የሙዚቃ ትምህርት ቤት',
      beautySalon: 'የሴቶች ሳሎን',

      // School — Students
      students: 'ተማሪዎች',
      registerStudent: 'ተማሪ ይመዝገቡ',
      register: 'ምዝገባ',
      addFirstStudent: 'የመጀመሪያ ተማሪዎን ያክሉ',
      fullName: 'ሙሉ ስም',
      phone: 'ስልክ',
      course: 'ኮርስ',
      basicComputer: 'መሠረታዊ ኮምፒዩተር',
      instrument: 'የሙዚቃ መሣሪያ',
      duration: 'ቆይታ',
      months: 'ወሮች',
      oneYear: '1 ዓመት (12 ወሮች)',
      totalFee: 'ጠቅላላ ክፍያ (ETB)',
      monthlyFee: 'ወርሃዊ ክፍያ (ETB)',
      enrolledDate: 'የምዝገባ ቀን',
      required: 'ይህ መስክ ያስፈልጋል',
      computer: 'ኮምፒዩተር',
      keyboard: 'ኪቦርድ',
      guitar: 'ጊታር',
      kirar: 'ክራር',

      // School — Payments
      payments: 'ክፍያዎች',
      recordPayment: 'ክፍያ ይመዝግቡ',
      amount: 'መጠን',
      paymentDate: 'የክፍያ ቀን',
      monthPaidFor: 'ለዚህ ወር ክፍያ',
      overdueStudents: 'ዘግይተው ያልከፈሉ ተማሪዎች',
      paymentHistory: 'የክፍያ ታሪክ',
      noPayments: 'እስካሁን ምንም ክፍያ አልተመዘገበም',
      paymentUpToDate: 'ክፍያ ወቅታዊ ነው',
      daysOverdue: 'ቀናት ዘግይቷል',
      lastPayment: 'የመጨረሻ ክፍያ',
      allUpToDate: 'ሁሉም ተማሪዎች ወቅቱን ጠብቀው ከፍለዋል! ✅',

      // Salon — Employees
      employees: 'ሰራተኞች',
      addEmployee: 'ሰራተኛ ያክሉ',
      hireDate: 'የቅጥር ቀን',
      employeeLinkedInfo: 'ለዚህ ሰራተኛ የመተግበሪያ ድርሻ ለመስጠት፣ ወደ Supabase → Authentication → Invite User ሄደው employee_id ን ያስተሳስሩ።',

      // Salon — Income
      dailyIncome: 'ዕለታዊ ገቢ',
      writeDailyIncome: 'ዕለታዊ ገቢ ጻፍ',
      incomeReport: 'የገቢ ሪፖርት',
      thisMonth: 'ይህ ወር',
      grandTotal: 'ጠቅላላ ድምር',
      todayIncome: 'የዛሬ ገቢ',
      noIncomeYet: 'በዚህ ወር ምንም ገቢ አልተመዘገበም',

      // Salon — Stock
      stock: 'ክምችት',
      addStock: 'ክምችት ያክሉ',
      stockName: 'የዕቃ ስም',
      quantity: 'ብዛት',
      unit: 'ክፍሉ (pcs/bottle/kg...)',
      lowStock: 'ዝቅተኛ ክምችት',
      threshold: 'ዝቅተኛ ክምችት ማስጠንቀቂያ',
      thresholdHint: 'ብዛቱ ከዚህ በታች ሲወርድ ማስጠንቀቂያ ያሳያል',

      // Used materials
      usedMaterials: 'ጥቅም ላይ የዋሉ ዕቃዎች / የተሸጡ',
      addMaterial: 'ዕቃ ያክሉ',
      noMaterialsAdded: 'ምንም ዕቃ አልታከለም — "ዕቃ ያክሉ" ተጫኑ',
      selectItem: '— ዕቃ ይምረጡ —',

      // Actions
      save: 'አስቀምጥ',
      cancel: 'ሰርዝ',
      delete: 'ሰርዝ',
      edit: 'አርም',
      search: 'ፈልግ...',
      add: 'ያክሉ',
      back: 'ተመለስ',
      viewAll: 'ሁሉንም ይመልከቱ',
      confirm: 'አረጋግጥ',

      // Status
      active: 'ንቁ',
      inactive: 'ንቁ ያልሆነ',
      today: 'ዛሬ',
      total: 'ጠቅላላ',
      notes: 'ማስታወሻ',
      optional: 'አስፈላጊ ካልሆነ ይዝለሉ',

      // Feedback
      noData: 'ምንም ውሂብ አልተገኘም',
      loading: 'በመጫን ላይ...',
      errorOccurred: 'ስህተት ተፈጥሯል',
      savedSuccess: 'በተሳካ ሁኔታ ተቀምጧል! ✅',
      addedSuccess: 'በተሳካ ሁኔታ ታክሏል! ✅',
      updatedSuccess: 'በተሳካ ሁኔታ ተዘምኗል! ✅',
      deletedSuccess: 'በተሳካ ሁኔታ ተሰርዟል! ✅',
      confirmDelete: 'መሰረዝ እንደሚፈልጉ እርግጠኛ ነዎት',
      tryAgain: 'እንደገና ሞክር',
      entries: 'ግቤቶች',

      // Dashboard stats
      overdueAlert: 'ተማሪ(ዎች) ከ30 ቀናት በላይ አልከፈሉም።',
      viewList: 'ዝርዝር ይመልከቱ →',
      modules: 'ሞጁሎች',
      studentSubtitle: 'ተማሪዎች · ክፍያዎች · ዘግይቶ',
      musicSubtitle: 'ኪቦርድ · ጊታር · ክራር',
      salonSubtitle: 'ሰራተኞች · ገቢ · ክምችት',
      recordEarnings: 'የዛሬን ገቢ ይመዝግቡ',
      viewMaterials: 'ያሉ ቁሳቁሶችን ይመልከቱ',
      welcomeBack: 'እንኳን ደህና መጡ',

      // No linked employee
      noEmployeeLinked: 'ምንም ሰራተኛ አልተሳሰረም። ሥራ ኃላፊዎን ያነጋግሩ።',

      // Labels
      inactive_label: 'ንቁ ያልሆነ',
      since: 'ከ',
      forMonth: 'ለ:',
      paid: 'የተከፈለ:',
    }
  }
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  })

export default i18n
