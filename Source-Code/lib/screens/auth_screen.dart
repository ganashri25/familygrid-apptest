import 'package:material_ui/material_ui.dart';
import '../providers/auth_state.dart';
import '../theme/app_theme.dart';
import '../widgets/fg_widgets.dart';

class AuthScreen extends StatefulWidget {
  final AuthState auth;
  const AuthScreen({super.key, required this.auth});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  String _mode = 'login'; // login | signup | forgot
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();
  final _tokenController = TextEditingController();
  final _newPasswordController = TextEditingController();
  String? _message;
  bool _isError = false;
  bool _showPassword = false;
  bool _showConfirmPassword = false;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    _tokenController.dispose();
    _newPasswordController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    setState(() {
      _message = null;
      _isError = false;
    });

    if (_mode == 'login') {
      final email = _emailController.text.trim();
      final pass = _passwordController.text;
      if (!email.contains('@') || pass.isEmpty) {
        setState(() {
          _message = 'Enter a valid email address and password.';
          _isError = true;
        });
        return;
      }
      final msg = await widget.auth.login(email, pass);
      if (msg == null && mounted) {
        setState(() {
          _message = widget.auth.error ?? 'Invalid email or password.';
          _isError = true;
        });
      }
    } else if (_mode == 'signup') {
      final name = _nameController.text.trim();
      final email = _emailController.text.trim();
      final pass = _passwordController.text;
      final confirm = _confirmPasswordController.text;
      if (name.length < 2 || !email.contains('@') || pass.length < 8 || pass != confirm) {
        setState(() {
          _message = pass != confirm
              ? 'Passwords do not match.'
              : 'Enter a valid name, email, and password (min 8 chars).';
          _isError = true;
        });
        return;
      }
      final msg = await widget.auth.signup(name, email, pass);
      if (msg == null && mounted) {
        setState(() {
          _message = widget.auth.error ?? 'Signup failed';
          _isError = true;
        });
      }
    } else {
      try {
        if (_tokenController.text.trim().isEmpty) {
          final email = _emailController.text.trim();
          if (!email.contains('@')) {
            setState(() {
              _message = 'Enter a valid email address.';
              _isError = true;
            });
            return;
          }
          final res = await widget.auth.api.forgotPassword(email);
          setState(() {
            _message = res['message'] as String? ?? 'Check your email for reset instructions.';
            if (res['resetToken'] is String) _tokenController.text = res['resetToken'] as String;
          });
        } else {
          final newPass = _newPasswordController.text;
          if (newPass.length < 8) {
            setState(() {
              _message = 'New password must be at least 8 characters.';
              _isError = true;
            });
            return;
          }
          final res = await widget.auth.api.resetPassword(
            _tokenController.text.trim(),
            newPass,
          );
          setState(() {
            _message = res['message'] as String? ?? 'Password updated.';
            _tokenController.clear();
            _newPasswordController.clear();
            _mode = 'login';
          });
        }
      } catch (e) {
        setState(() {
          _message = e.toString();
          _isError = true;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.deepNavy,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Card(
              color: AppTheme.cream,
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Center(
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(14),
                        child: Image.asset(
                          '../mobile/assets/images/familygrid-logo.png',
                          width: 64,
                          height: 64,
                          fit: BoxFit.cover,
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    const Text('FamilyGrid', textAlign: TextAlign.center, style: TextStyle(fontSize: 26, fontWeight: FontWeight.w600, color: AppTheme.deepNavy)),
                    const SizedBox(height: 4),
                    Text(
                      _mode == 'login' ? 'Sign in to your account' : _mode == 'signup' ? 'Create your account' : 'Reset password',
                      style: const TextStyle(fontSize: 14, color: AppTheme.teal, fontWeight: FontWeight.w500),
                    ),
                    const SizedBox(height: 16),
                    if (_message != null) ...[
                      FgStatusBanner(message: _message!, isError: _isError),
                      const SizedBox(height: 12),
                    ],
                    if (_mode == 'signup') ...[
                      TextField(controller: _nameController, decoration: const InputDecoration(labelText: 'Full Name')),
                      const SizedBox(height: 12),
                    ],
                    TextField(
                      controller: _emailController,
                      keyboardType: TextInputType.emailAddress,
                      decoration: const InputDecoration(labelText: 'Email Address'),
                    ),
                    if (_mode != 'forgot') ...[
                      const SizedBox(height: 12),
                      TextField(
                        controller: _passwordController,
                        obscureText: !_showPassword,
                        decoration: InputDecoration(
                          labelText: 'Password (min 8 chars)',
                          suffixIcon: IconButton(
                            tooltip: _showPassword ? 'Hide password' : 'Show password',
                            icon: Icon(_showPassword ? Icons.visibility_off : Icons.visibility),
                            onPressed: () => setState(() => _showPassword = !_showPassword),
                          ),
                        ),
                      ),
                    ],
                    if (_mode == 'signup') ...[
                      const SizedBox(height: 12),
                      TextField(
                        controller: _confirmPasswordController,
                        obscureText: !_showConfirmPassword,
                        decoration: InputDecoration(
                          labelText: 'Confirm Password',
                          suffixIcon: IconButton(
                            tooltip: _showConfirmPassword ? 'Hide confirm password' : 'Show confirm password',
                            icon: Icon(_showConfirmPassword ? Icons.visibility_off : Icons.visibility),
                            onPressed: () => setState(() => _showConfirmPassword = !_showConfirmPassword),
                          ),
                        ),
                      ),
                    ],
                    if (_mode == 'forgot' && _tokenController.text.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      TextField(controller: _tokenController, decoration: const InputDecoration(labelText: 'Reset Token')),
                      const SizedBox(height: 12),
                      TextField(
                        controller: _newPasswordController,
                        obscureText: !_showPassword,
                        decoration: InputDecoration(
                          labelText: 'New Password (min 8 chars)',
                          suffixIcon: IconButton(
                            tooltip: _showPassword ? 'Hide new password' : 'Show new password',
                            icon: Icon(_showPassword ? Icons.visibility_off : Icons.visibility),
                            onPressed: () => setState(() => _showPassword = !_showPassword),
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: widget.auth.loading ? null : _submit,
                      child: Text(widget.auth.loading ? 'Please wait...' : _mode == 'login' ? 'Login' : _mode == 'signup' ? 'Sign Up' : 'Submit'),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      alignment: WrapAlignment.spaceBetween,
                      children: [
                        if (_mode != 'login')
                          TextButton(onPressed: () => setState(() { _mode = 'login'; _message = null; }), child: const Text('Back to Login')),
                        if (_mode != 'signup')
                          TextButton(onPressed: () => setState(() { _mode = 'signup'; _message = null; }), child: const Text('Create Account')),
                        if (_mode != 'forgot')
                          TextButton(onPressed: () => setState(() { _mode = 'forgot'; _message = null; }), child: const Text('Forgot Password?')),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
