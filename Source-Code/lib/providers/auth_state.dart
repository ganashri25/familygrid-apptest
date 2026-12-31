import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';

class AuthState extends ChangeNotifier {
  static const _tokenKey = 'familygrid_jwt';

  final ApiService api;
  Map<String, dynamic>? _user;
  bool _initialized = false;
  bool _loading = false;
  String? _error;

  AuthState(this.api);

  Map<String, dynamic>? get user => _user;
  bool get isAuthenticated => _user != null && api.token != null;
  bool get initialized => _initialized;
  bool get loading => _loading;
  String? get error => _error;

  Future<void> restoreSession() async {
    final prefs = await SharedPreferences.getInstance();
    final savedToken = prefs.getString(_tokenKey);
    if (savedToken != null && savedToken.isNotEmpty) {
      api.token = savedToken;
      try {
        _user = await api.me();
      } catch (_) {
        api.token = null;
        await prefs.remove(_tokenKey);
      }
    }
    _initialized = true;
    notifyListeners();
  }

  Future<String?> login(String email, String password) async {
    _loading = true;
    _error = null;
    notifyListeners();
    try {
      final res = await api.login(email, password);
      await _persist(res);
      return res['message'] as String?;
    } catch (e) {
      _error = e.toString();
      return null;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<String?> signup(String fullName, String email, String password) async {
    _loading = true;
    _error = null;
    notifyListeners();
    try {
      final res = await api.signup(fullName, email, password);
      await _persist(res);
      return res['message'] as String?;
    } catch (e) {
      _error = e.toString();
      return null;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    try {
      await api.logout();
    } catch (_) {
      // Clear local session even if network fails.
    }
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    api.token = null;
    _user = null;
    notifyListeners();
  }

  Future<void> _persist(Map<String, dynamic> res) async {
    final token = res['token'] as String;
    api.token = token;
    _user = res['user'] as Map<String, dynamic>;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
  }
}
