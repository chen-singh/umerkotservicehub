package pk.umerkot.finder;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/admin")
public class AdminController {
	
  private final Repos.ProviderRepo providers; private final Repos.ReviewRepo reviews; private final Repos.UserRepo users; private final RatingService rating;
  
  AdminController(Repos.ProviderRepo p, Repos.ReviewRepo r, Repos.UserRepo u, RatingService s){ providers=p; reviews=r; users=u; rating=s; }

  
  @GetMapping("/stats") public Map<String,Object> stats(){
    long pending = providers.findAll().stream().filter(p -> !p.verified).count();
    return Map.of("users", users.count(), "providers", providers.count(), "pendingProviders", pending, "reviews", reviews.count());
  }
  @GetMapping("/providers") public List<Provider> all(){ return providers.findAll(); }
  
  @PutMapping("/providers/{id}/verify") public ResponseEntity<?> verify(@PathVariable Long id, @RequestParam boolean value){
    return providers.findById(id).<ResponseEntity<?>>map(p -> { p.verified = value; return ResponseEntity.ok(providers.save(p)); }).orElse(ResponseEntity.notFound().build());
  }
  
  @DeleteMapping("/providers/{id}") public ResponseEntity<?> delProvider(@PathVariable Long id){
    reviews.findByProviderIdOrderByCreatedAtDesc(id).forEach(reviews::delete); providers.deleteById(id); return ResponseEntity.ok(Map.of("deleted", id));
  }
  @GetMapping("/reviews") public List<Review> allReviews(){ return reviews.findAll(); }
  
  @DeleteMapping("/reviews/{id}") public ResponseEntity<?> delReview(@PathVariable Long id){
    return reviews.findById(id).<ResponseEntity<?>>map(r -> { reviews.delete(r); rating.recalc(r.providerId); return ResponseEntity.ok(Map.of("deleted", id)); }).orElse(ResponseEntity.notFound().build());
  }
}
