import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiException implements Exception {
  final String message;
  final int statusCode;
  ApiException(this.message, this.statusCode);

  @override
  String toString() => message;
}

class ApiService {
  /// Android emulator maps localhost to 10.0.2.2. Override via --dart-define=API_BASE_URL=...
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8080/api/v1',
  );

  String? token;

  Map<String, String> _headers() => {
        'Content-Type': 'application/json',
        if (token != null && token!.isNotEmpty) 'Authorization': 'Bearer $token',
      };

  Future<dynamic> _request(String method, String path, {Map<String, dynamic>? body}) async {
    final uri = Uri.parse('$baseUrl$path');
    final encoded = body == null ? null : jsonEncode(body);
    late http.Response response;
    switch (method) {
      case 'GET':
        response = await http.get(uri, headers: _headers());
      case 'POST':
        response = await http.post(uri, headers: _headers(), body: encoded);
      case 'DELETE':
        response = await http.delete(uri, headers: _headers());
      default:
        throw ApiException('Unsupported HTTP method: $method', 0);
    }

    if (response.statusCode == 204) return null;
    final dynamic data = response.body.isNotEmpty ? jsonDecode(response.body) : {};
    if (response.statusCode < 200 || response.statusCode >= 300) {
      final msg = data is Map && data['message'] is String
          ? data['message'] as String
          : 'Request failed (${response.statusCode})';
      throw ApiException(msg, response.statusCode);
    }
    return data;
  }

  // Auth
  Future<Map<String, dynamic>> signup(String fullName, String email, String password) async =>
      await _request('POST', '/auth/signup', body: {'fullName': fullName, 'email': email, 'password': password})
          as Map<String, dynamic>;

  Future<Map<String, dynamic>> login(String email, String password) async =>
      await _request('POST', '/auth/login', body: {'email': email, 'password': password})
          as Map<String, dynamic>;

  Future<Map<String, dynamic>> forgotPassword(String email) async =>
      await _request('POST', '/auth/forgot-password', body: {'email': email}) as Map<String, dynamic>;

  Future<Map<String, dynamic>> resetPassword(String resetToken, String newPassword) async =>
      await _request('POST', '/auth/reset-password', body: {'token': resetToken, 'newPassword': newPassword})
          as Map<String, dynamic>;

  Future<void> logout() async => _request('POST', '/auth/logout');

  Future<Map<String, dynamic>> me() async => await _request('GET', '/auth/me') as Map<String, dynamic>;

  // Core resources (real backend data only)
  Future<List<dynamic>> getFamilyMembers() async => await _request('GET', '/family-members') as List<dynamic>;
  Future<Map<String, dynamic>> createFamilyMember(Map<String, dynamic> payload) async =>
      await _request('POST', '/family-members', body: payload) as Map<String, dynamic>;

  Future<List<dynamic>> getMeasurements() async => await _request('GET', '/measurements') as List<dynamic>;
  Future<List<dynamic>> getBrands() async => await _request('GET', '/brands') as List<dynamic>;
  Future<List<dynamic>> getSizes() async => await _request('GET', '/sizes') as List<dynamic>;
  Future<List<dynamic>> getPurchases() async => await _request('GET', '/purchases') as List<dynamic>;
  Future<List<dynamic>> getNotes() async => await _request('GET', '/notes') as List<dynamic>;
}
