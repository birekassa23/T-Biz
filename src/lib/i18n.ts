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
      password: 'Password',
      email: 'Email',
      loginError: 'Invalid email or password',
      profileNotFound: 'Profile not found. Contact the owner.',
      home: 'Home',
      schools: 'Schools',
      welcomeBack: 'Welcome back',
      noEmployeeLinked: 'No employee record linked to your account. Contact the owner.',

      // Navigation
      dashboard: 'Manage your Business',
      myDashboard: 'My Dashboard',
      computerSchool: 'Computer School',
      basicComputer: 'Basic Computer',
      musicSchool: 'Music School',
      beautySalon: 'Beauty Salon',
      incomeReport: 'Income Report',
      salonHistory: 'Salon Income History',
      history: 'History',
      salonDashboard: 'My Dashboard',

      // Dashboard
      schoolDashboard: 'School Dashboard',
      totalStudents: 'Total Active',
      overdue: 'Overdue',
      overdueDesc: 'Students who have not paid this month',
      overdueAlert: 'student(s) have not paid in over 30 days.',
      overdueStudents: 'Overdue Students',
      totalIncome: 'Total Income',
      todayEarnings: "Today's Earnings",
      itemsLowStock: 'items low on stock',
      checkStock: 'Tap to view stock items',
      recentIncome: 'Recent Income',
      recentActivity: 'Recent Activity',
      recentSchoolActivity: 'Recent School Payments',
      recentSalonActivity: 'Recent Salon Income',
      viewAll: 'View All',
      viewList: 'View list →',
      addNew: 'Add New',
      all: 'All',
      salon: 'Salon',
      school: 'School',
      startRecordingToday: 'Start recording your income today!',
      writeTodayGet: 'Write Income',
      noRecentPayments: 'Recent payments will appear here.',
      studentSubtitle: 'Computer · Music · Overdue',
      salonSubtitle: 'Employees · Income · Stock',
      musicSubtitle: 'Keyboard · Guitar · Kirar',
      recordEarnings: "Record today's earnings",
      viewMaterials: 'View available materials',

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

      // Student CRUD
      editStudent: 'Edit Student',
      lastUpdated: 'Last updated',

      // School — Payments
      payments: 'payments',
      recordPayment: 'Record Payment',
      amount: 'Amount',
      paymentDate: 'Payment Date',
      monthPaidFor: 'Month Paid For',
      paymentHistory: 'Payment History',
      noPayments: 'No payments recorded yet',
      paymentUpToDate: 'Payment up to date',
      daysOverdue: 'days overdue',
      lastPayment: 'Last Payment',
      allUpToDate: 'All students are up to date!',

      // School — History / Report
      schoolHistory: 'School Payment History',
      schoolReport: 'School Report',
      schoolReportSub: 'Income · Students · Trends',
      monthlyIncome: 'Monthly Income',
      dailyTrend: 'Daily Trend',
      last30Days: 'last 30 days',
      incomeByCourse: 'Income by Course',
      topStudents: 'Top Students',
      paymentsWillAppear: 'Payment records will appear here.',
      allYears: 'All Years',

      // Salon — Employees
      employees: 'Employees',
      addEmployee: 'Add Employee',
      hireDate: 'Hire Date',
      employeeLinkedInfo: 'To give this employee app access, go to Supabase → Authentication → Invite User, then link their employee_id in profiles.',

      // Salon — Income
      dailyIncome: 'Daily Income',
      writeDailyIncome: 'Write Daily Income',
      thisMonth: 'This Month',
      thisYear: 'This Year',
      grandTotal: 'Grand Total',
      todayIncome: "Today's Income",
      noIncomeYet: 'No income recorded this month yet',
      allMonths: 'All Months',
      allCourses: 'All Courses',
      current: 'Current',
      for: 'for',
      materialsUsed: 'materials used',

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
      confirm: 'Confirm',
      confirmDelete: 'Are you sure you want to delete',

      // Status
      active: 'Active',
      inactive: 'Inactive',
      today: 'Today',
      total: 'Total',
      notes: 'Notes',
      optional: 'optional',
      income: 'Income',
      entries: 'entries',

      // Feedback
      noData: 'No data found',
      loading: 'Loading...',
      errorOccurred: 'An error occurred',
      savedSuccess: 'Saved successfully!',
      addedSuccess: 'Added successfully!',
      updatedSuccess: 'Updated successfully!',
      deletedSuccess: 'Deleted successfully!',
      tryAgain: 'Try Again',

      // Misc labels
      inactive_label: 'Inactive',
      since: 'Since',
      forMonth: 'For:',
      paid: 'Paid:',
      modules: 'Modules',
    }
  },
  am: {
    translation: {
      // App
      appName: 'ቲ-ቢዝ',
      multiInstitutionManager: 'ባለ ብዙ ተቋም አስተዳዳሪ',

      // Auth
      login: 'ግባ',
      logout: 'ውጣ',
      username: 'የተጠቃሚ ስም',
      password: 'የምስጢር ቃል',
      email: 'ኢሜይል',
      loginError: 'ኢሜይል ወይም የምስጢር ቃሉ ትክክል አይደለም',
      profileNotFound: 'መገለጫ አልተገኘም። ባለቤቱን ያነጋግሩ።',
      home: 'መነሻ',
      schools: 'ትምህርት ቤቶች',
      welcomeBack: 'እንኳን ደህና መጡ',
      noEmployeeLinked: 'ከሂሳብዎ ጋር የሰራተኛ መዝገብ አልተያያዘም። ባለቤቱን ያነጋግሩ።',

      // Navigation
      dashboard: 'ዳሽቦርድ',
      myDashboard: 'የኔ ዳሽቦርድ',
      computerSchool: 'የኮምፒዩተር ትምህርት ቤት',
      basicComputer: 'መሠረታዊ ኮምፒዩተር',
      musicSchool: 'የሙዚቃ ትምህርት ቤት',
      beautySalon: 'የሴቶች ሳሎን',
      incomeReport: 'የገቢ ሪፖርት',
      salonHistory: 'የሳሎን ገቢ ታሪክ',
      history: 'ታሪክ',
      salonDashboard: 'የኔ ዳሽቦርድ',

      // Dashboard
      schoolDashboard: 'የትምህርት ቤት ዳሽቦርድ',
      totalStudents: 'ጠቅላላ ንቁ',
      overdue: 'ዘግይቶ ያልከፈሉ',
      overdueDesc: 'በዚህ ወር ያልከፈሉ ተማሪዎች',
      overdueAlert: 'ተማሪ(ዎች) ከ30 ቀናት በላይ አልከፈሉም።',
      overdueStudents: 'ዘግይተው ያልከፈሉ ተማሪዎች',
      totalIncome: 'ጠቅላላ ገቢ',
      todayEarnings: 'የዛሬ ገቢ',
      itemsLowStock: 'ዕቃዎች አነስተኛ ክምችት አላቸው',
      checkStock: 'ለማየት ይጫኑ',
      recentIncome: 'የቅርብ ጊዜ ገቢ',
      recentActivity: 'የቅርብ ጊዜ እንቅስቃሴ',
      recentSchoolActivity: 'የቅርብ ጊዜ የትምህርት ቤት ክፍያዎች',
      recentSalonActivity: 'የቅርብ ጊዜ የሳሎን ገቢ',
      viewAll: 'ሁሉንም ይመልከቱ',
      viewList: 'ዝርዝር ይመልከቱ →',
      addNew: 'አዲስ ጨምር',
      all: 'ሁሉም',
      salon: 'ሳሎን',
      school: 'ትምህርት ቤት',
      startRecordingToday: 'የዛሬን ገቢ ዛሬ ይጀምሩ!',
      writeTodayGet: 'ገቢ ጻፍ',
      noRecentPayments: 'ቅርብ ጊዜ ክፍያዎች እዚህ ይታያሉ።',
      studentSubtitle: 'ኮምፒዩተር · ሙዚቃ · ዘግይቶ ያልከፈሉ',
      salonSubtitle: 'ሰራተኞች · ገቢ · ክምችት',
      musicSubtitle: 'ኪቦርድ · ጊታር · ክራር',
      recordEarnings: 'የዛሬን ገቢ ይመዝግቡ',
      viewMaterials: 'ያሉ ቁሳቁሶችን ይመልከቱ',

      // School — Students
      students: 'ተማሪዎች',
      registerStudent: 'ተማሪ ይመዝገቡ',
      register: 'ምዝገባ',
      addFirstStudent: 'የመጀመሪያ ተማሪዎን ያክሉ',
      fullName: 'ሙሉ ስም',
      phone: 'ስልክ',
      course: 'ኮርስ',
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

      // Student CRUD
      editStudent: 'ተማሪ አርም',
      lastUpdated: 'የመጨረሻ ዝማኔ',

      // School — Payments
      payments: 'ክፍያዎች',
      recordPayment: 'ክፍያ ይመዝግቡ',
      amount: 'መጠን',
      paymentDate: 'የክፍያ ቀን',
      monthPaidFor: 'ለዚህ ወር ክፍያ',
      paymentHistory: 'የክፍያ ታሪክ',
      noPayments: 'እስካሁን ምንም ክፍያ አልተመዘገበም',
      paymentUpToDate: 'ክፍያ ወቅታዊ ነው',
      daysOverdue: 'ቀናት ዘግይቷል',
      lastPayment: 'የመጨረሻ ክፍያ',
      allUpToDate: 'ሁሉም ተማሪዎች ወቅቱን ጠብቀው ከፍለዋል! ✅',

      // School — History / Report
      schoolHistory: 'የትምህርት ቤት ክፍያ ታሪክ',
      schoolReport: 'የትምህርት ቤት ሪፖርት',
      schoolReportSub: 'ገቢ · ተማሪዎች · አዝማሚያ',
      monthlyIncome: 'ወርሃዊ ገቢ',
      dailyTrend: 'ዕለታዊ አዝማሚያ',
      last30Days: 'ባለፉት 30 ቀናት',
      incomeByCourse: 'ገቢ በኮርስ',
      topStudents: 'ምርጥ ተማሪዎች',
      paymentsWillAppear: 'የክፍያ መዝገቦች እዚህ ይታያሉ።',
      allYears: 'ሁሉም ዓመታት',

      // Salon — Employees
      employees: 'ሰራተኞች',
      addEmployee: 'ሰራተኛ ያክሉ',
      hireDate: 'የቅጥር ቀን',
      employeeLinkedInfo: 'ለዚህ ሰራተኛ የመተግበሪያ ድርሻ ለመስጠት፣ ወደ Supabase → Authentication → Invite User ሄደው employee_id ን ያስተሳስሩ።',

      // Salon — Income
      dailyIncome: 'ዕለታዊ ገቢ',
      writeDailyIncome: 'ዕለታዊ ገቢ ጻፍ',
      thisMonth: 'ይህ ወር',
      thisYear: 'ይህ ዓመት',
      grandTotal: 'ጠቅላላ ድምር',
      todayIncome: 'የዛሬ ገቢ',
      noIncomeYet: 'ለዚህ ወር ምንም ገቢ አልተመዘገበም',
      allMonths: 'ሁሉም ወሮች',
      allCourses: 'ሁሉም ኮርሶች',
      current: 'አሁን',
      for: 'ለ',
      materialsUsed: 'ጥቅም ላይ የዋሉ ዕቃዎች',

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
      confirm: 'አረጋግጥ',
      confirmDelete: 'መሰረዝ እንደሚፈልጉ እርግጠኛ ነዎት',

      // Status
      active: 'ንቁ',
      inactive: 'ንቁ ያልሆነ',
      today: 'ዛሬ',
      total: 'ጠቅላላ',
      notes: 'ማስታወሻ',
      optional: 'አስፈላጊ ካልሆነ ይዝለሉ',
      income: 'ገቢ',
      entries: 'ግቤቶች',

      // Feedback
      noData: 'ምንም ውሂብ አልተገኘም',
      loading: 'በመጫን ላይ...',
      errorOccurred: 'ስህተት ተፈጥሯል',
      savedSuccess: 'በተሳካ ሁኔታ ተቀምጧል! ✅',
      addedSuccess: 'በተሳካ ሁኔታ ታክሏል! ✅',
      updatedSuccess: 'በተሳካ ሁኔታ ተዘምኗል! ✅',
      deletedSuccess: 'በተሳካ ሁኔታ ተሰርዟል! ✅',
      tryAgain: 'እንደገና ሞክር',

      // Misc labels
      inactive_label: 'ንቁ ያልሆነ',
      since: 'ከ',
      forMonth: 'ለ:',
      paid: 'የተከፈለ:',
      modules: 'ሞጁሎች',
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
