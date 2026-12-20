package pk.umerkot.finder;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/auth")
public class AuthController {
	
  record RegisterReq(@NotBlank String name, @Email @NotBlank String email, @Size(min=6) String password, String phone, String role) {}
  
  record LoginReq(@NotBlank String email, @NotBlank String password) {}
  
  private final Repos.UserRepo users; private final PasswordEncoder enc; private final JwtUtil jwt;
  
  AuthController(Repos.UserRepo u, PasswordEncoder e, JwtUtil j){ users=u; enc=e; jwt=j; }

  @PostMapping("/register")
  public ResponseEntity<?> register(@jakarta.validation.Valid @RequestBody RegisterReq r){
    if (users.findByEmail(r.email()).isPresent()) return ResponseEntity.status(409).body(Map.of("error","Email already registered"));
    User u = new User(); u.name=r.name(); u.email=r.email().toLowerCase(); u.password=enc.encode(r.password()); u.phone=r.phone();
    u.role = "PROVIDER".equals(r.role()) ? "PROVIDER" : "USER";
    users.save(u);
    return ResponseEntity.ok(Map.of("token", jwt.create(u), "user", u));
  }
  
  @PostMapping("/login")
  public ResponseEntity<?> login(@jakarta.validation.Valid @RequestBody LoginReq r){
    var u = users.findByEmail(r.email().toLowerCase());
    if (u.isEmpty() || !enc.matches(r.password(), u.get().password)) return ResponseEntity.status(401).body(Map.of("error","Invalid email or password"));
    return ResponseEntity.ok(Map.of("token", jwt.create(u.get()), "user", u.get()));
  }
  
  @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
  public ResponseEntity<?> invalid(){ return ResponseEntity.badRequest().body(Map.of("error","Please check the form fields")); }
}
