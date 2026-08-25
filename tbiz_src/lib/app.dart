import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'core/theme/app_theme.dart';
import 'core/providers/auth_provider.dart';
import 'l10n/l10n.dart';
import 'features/auth/login_screen.dart';
import 'features/dashboard/owner_dashboard_screen.dart';
import 'features/dashboard/employee_home_screen.dart';
import 'features/school/students/student_list_screen.dart';
import 'features/school/students/register_student_screen.dart';
import 'features/school/students/student_detail_screen.dart';
import 'features/school/payments/record_payment_screen.dart';
import 'features/school/payments/overdue_students_screen.dart';
import 'features/salon/employees/employee_list_screen.dart';
import 'features/salon/employees/employee_form_screen.dart';
import 'features/salon/employees/employee_detail_screen.dart';
import 'features/salon/income/income_report_screen.dart';
import 'features/salon/income/write_daily_income_screen.dart';
import 'features/salon/stock/stock_list_screen.dart';
import 'features/salon/stock/stock_form_screen.dart';

final _localeProvider = StateProvider<Locale>((ref) => const Locale('en'));

class TBizApp extends ConsumerStatefulWidget {
  const TBizApp({super.key});

  @override
  ConsumerState<TBizApp> createState() => _TBizAppState();
}

class _TBizAppState extends ConsumerState<TBizApp> {
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();
    _router = GoRouter(
      initialLocation: '/login',
      redirect: (context, state) async {
        final session = Supabase.instance.client.auth.currentSession;
        final isLoggingIn = state.matchedLocation == '/login';

        if (session == null) {
          return isLoggingIn ? null : '/login';
        }

        if (isLoggingIn) {
          try {
            final profile = await Supabase.instance.client
                .from('profiles')
                .select()
                .eq('id', session.user.id)
                .maybeSingle();

            if (profile == null) return '/login';
            final role = profile['role'] as String;
            if (role == 'owner') return '/dashboard';
            if (role == 'salon_employee') return '/employee-home';
          } catch (_) {
            return '/login';
          }
        }

        return null;
      },
      routes: [
        GoRoute(
          path: '/login',
          builder: (context, state) => const LoginScreen(),
        ),
        GoRoute(
          path: '/dashboard',
          builder: (context, state) => const OwnerDashboardScreen(),
        ),
        GoRoute(
          path: '/employee-home',
          builder: (context, state) => const EmployeeHomeScreen(),
        ),
        GoRoute(
          path: '/school/:type/students',
          builder: (context, state) {
            final type = state.pathParameters['type']!;
            return StudentListScreen(schoolType: type);
          },
        ),
        GoRoute(
          path: '/school/:type/students/register',
          builder: (context, state) {
            final type = state.pathParameters['type']!;
            return RegisterStudentScreen(schoolType: type);
          },
        ),
        GoRoute(
          path: '/school/:type/students/:id',
          builder: (context, state) {
            final studentId = state.pathParameters['id']!;
            final type = state.pathParameters['type']!;
            return StudentDetailScreen(studentId: studentId, schoolType: type);
          },
        ),
        GoRoute(
          path: '/school/:type/payments/overdue',
          builder: (context, state) {
            final type = state.pathParameters['type']!;
            return OverdueStudentsScreen(schoolType: type);
          },
        ),
        GoRoute(
          path: '/school/:type/students/:id/payment',
          builder: (context, state) {
            final studentId = state.pathParameters['id']!;
            return RecordPaymentScreen(studentId: studentId);
          },
        ),
        GoRoute(
          path: '/salon/employees',
          builder: (context, state) => const EmployeeListScreen(),
        ),
        GoRoute(
          path: '/salon/employees/add',
          builder: (context, state) => const EmployeeFormScreen(),
        ),
        GoRoute(
          path: '/salon/employees/:id',
          builder: (context, state) {
            final employeeId = state.pathParameters['id']!;
            return EmployeeDetailScreen(employeeId: employeeId);
          },
        ),
        GoRoute(
          path: '/salon/employees/:id/edit',
          builder: (context, state) {
            final employeeId = state.pathParameters['id']!;
            return EmployeeFormScreen(employeeId: employeeId);
          },
        ),
        GoRoute(
          path: '/salon/income',
          builder: (context, state) => const IncomeReportScreen(),
        ),
        GoRoute(
          path: '/salon/income/write',
          builder: (context, state) => const WriteDailyIncomeScreen(),
        ),
        GoRoute(
          path: '/salon/stock',
          builder: (context, state) => const StockListScreen(),
        ),
        GoRoute(
          path: '/salon/stock/add',
          builder: (context, state) => const StockFormScreen(),
        ),
        GoRoute(
          path: '/salon/stock/:id/edit',
          builder: (context, state) {
            final itemId = state.pathParameters['id']!;
            return StockFormScreen(itemId: itemId);
          },
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final locale = ref.watch(_localeProvider);

    return MaterialApp.router(
      title: 'T-Biz',
      theme: appTheme,
      routerConfig: _router,
      locale: locale,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale('en'),
        Locale('am'),
      ],
      debugShowCheckedModeBanner: false,
    );
  }
}

// Expose locale provider for language switcher
final localeProvider = _localeProvider;
