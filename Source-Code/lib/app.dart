import 'package:material_ui/material_ui.dart';

import 'providers/auth_state.dart';
import 'screens/auth_screen.dart';
import 'services/api_service.dart';
import 'theme/app_theme.dart';
import 'widgets/fg_widgets.dart';

class RainWaterApp extends StatefulWidget {
  const RainWaterApp({super.key});

  @override
  State<RainWaterApp> createState() => _RainWaterAppState();
}

class _RainWaterAppState extends State<RainWaterApp> {
  final _api = ApiService();
  late final AuthState _auth;
  int _selectedIndex = 0;

  @override
  void initState() {
    super.initState();
    _auth = AuthState(_api);
    _auth.restoreSession();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _auth,
      builder: (context, _) {
        return MaterialApp(
          title: 'FamilyGrid',
          debugShowCheckedModeBanner: false,
          theme: AppTheme.light,
          darkTheme: AppTheme.dark,
          themeMode: ThemeMode.light,
          home: !_auth.initialized
              ? const Scaffold(body: Center(child: CircularProgressIndicator()))
              : !_auth.isAuthenticated
                  ? AuthScreen(auth: _auth)
                  : Scaffold(
                      appBar: AppBar(
                        title: Row(
                          children: [
                            ClipRRect(
                              borderRadius: BorderRadius.circular(8),
                              child: Image.asset(
                                '../mobile/assets/images/familygrid-logo.png',
                                width: 32,
                                height: 32,
                                fit: BoxFit.cover,
                              ),
                            ),
                            const SizedBox(width: 10),
                            const Text('FamilyGrid'),
                          ],
                        ),
                        actions: [
                          IconButton(
                            tooltip: 'Logout',
                            icon: const Icon(Icons.logout),
                            onPressed: _auth.logout,
                          ),
                        ],
                      ),
                      body: IndexedStack(
                        index: _selectedIndex,
                        children: [
                          _LiveListScreen(
                            title: 'Family Members',
                            loader: _api.getFamilyMembers,
                            itemTitle: (m) => m['fullName']?.toString() ?? 'Member',
                            itemSubtitle: (m) => m['relationship']?.toString() ?? '',
                            emptyIcon: Icons.group_outlined,
                          ),
                          _LiveListScreen(
                            title: 'Measurements',
                            loader: _api.getMeasurements,
                            itemTitle: (m) => '${m['category']} · ${m['value']} ${m['unit']}',
                            itemSubtitle: (m) => 'Measured ${m['measuredAt'] ?? ''}',
                            emptyIcon: Icons.straighten_outlined,
                          ),
                          _LiveListScreen(
                            title: 'Purchases',
                            loader: _api.getPurchases,
                            itemTitle: (m) => m['itemName']?.toString() ?? 'Purchase',
                            itemSubtitle: (m) => '${m['currency']} ${m['price']} · ${m['purchasedAt'] ?? ''}',
                            emptyIcon: Icons.shopping_bag_outlined,
                          ),
                          _LiveListScreen(
                            title: 'Notes',
                            loader: _api.getNotes,
                            itemTitle: (m) => m['title']?.toString() ?? 'Note',
                            itemSubtitle: (m) => m['body']?.toString() ?? '',
                            emptyIcon: Icons.notes_outlined,
                          ),
                        ],
                      ),
                      bottomNavigationBar: NavigationBar(
                        selectedIndex: _selectedIndex,
                        onDestinationSelected: (i) => setState(() => _selectedIndex = i),
                        destinations: const [
                          NavigationDestination(icon: Icon(Icons.group_outlined), selectedIcon: Icon(Icons.group), label: 'Members'),
                          NavigationDestination(icon: Icon(Icons.straighten_outlined), selectedIcon: Icon(Icons.straighten), label: 'Measures'),
                          NavigationDestination(icon: Icon(Icons.shopping_bag_outlined), selectedIcon: Icon(Icons.shopping_bag), label: 'Purchases'),
                          NavigationDestination(icon: Icon(Icons.notes_outlined), selectedIcon: Icon(Icons.notes), label: 'Notes'),
                        ],
                      ),
                    ),
        );
      },
    );
  }
}

class _LiveListScreen extends StatefulWidget {
  final String title;
  final Future<List<dynamic>> Function() loader;
  final String Function(Map<String, dynamic>) itemTitle;
  final String Function(Map<String, dynamic>) itemSubtitle;
  final IconData emptyIcon;

  const _LiveListScreen({
    required this.title,
    required this.loader,
    required this.itemTitle,
    required this.itemSubtitle,
    required this.emptyIcon,
  });

  @override
  State<_LiveListScreen> createState() => _LiveListScreenState();
}

class _LiveListScreenState extends State<_LiveListScreen> {
  late Future<List<dynamic>> _future;

  @override
  void initState() {
    super.initState();
    _future = widget.loader();
  }

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: () async => setState(() { _future = widget.loader(); }),
      child: FutureBuilder<List<dynamic>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  FgStatusBanner(message: 'Failed to load ${widget.title}: ${snapshot.error}', isError: true),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: () => setState(() { _future = widget.loader(); }),
                    child: const Text('Retry'),
                  ),
                ],
              ),
            );
          }
          final items = snapshot.data ?? [];
          if (items.isEmpty) {
            return FgEmptyState(
              icon: widget.emptyIcon,
              title: 'No ${widget.title} yet',
              subtitle: 'Data is loaded directly from the FamilyGrid backend API.',
            );
          }
          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: items.length,
            separatorBuilder: (_, __) => const SizedBox(height: 8),
            itemBuilder: (context, i) {
              final row = items[i] as Map<String, dynamic>;
              return Card(
                child: ListTile(
                  title: Text(widget.itemTitle(row), style: const TextStyle(fontWeight: FontWeight.w600)),
                  subtitle: Text(widget.itemSubtitle(row)),
                ),
              );
            },
          );
        },
      ),
    );
  }
}
