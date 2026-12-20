package pk.umerkot.finder;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.*;

@RestController @RequestMapping("/api")
public class ProviderController {
  static final List<String> CATEGORIES = List.of("Electrician","Plumber","Tutor","Beautician","Technician","Carpenter","Painter","Mechanic","AC Repair","Other");
  record ProviderReq(String name, String category, String description, String phone, String whatsapp, String address, String area, Double latitude, Double longitude, Double serviceRadiusKm) {}
  record ReviewReq(int rating, String comment) {}
  private final Repos.ProviderRepo providers; private final Repos.ReviewRepo reviews; private final Repos.UserRepo users; private final RatingService rating;
  ProviderController(Repos.ProviderRepo p, Repos.ReviewRepo r, Repos.UserRepo u, RatingService s){ providers=p; reviews=r; users=u; rating=s; }

  @GetMapping("/categories") public List<String> categories(){ return CATEGORIES; }

  /** Search verified providers: category, text, nearby (lat/lng/radiusKm), min rating, sort. */
  @GetMapping("/providers")
  public List<Provider> search(@RequestParam(required=false) String category, @RequestParam(required=false) String q,
      @RequestParam(required=false) Double lat, @RequestParam(required=false) Double lng,
      @RequestParam(required=false) Double radiusKm, @RequestParam(required=false) Double minRating,
      @RequestParam(defaultValue="distance") String sort){
    Stream<Provider> s = providers.findByVerifiedTrue().stream();
    if (category != null && !category.isBlank()) s = s.filter(p -> p.category.equalsIgnoreCase(category));
    if (q != null && !q.isBlank()) { String k = q.toLowerCase(); s = s.filter(p -> (p.name+" "+p.description+" "+p.area+" "+p.category).toLowerCase().contains(k)); }
    if (minRating != null) s = s.filter(p -> p.ratingAvg >= minRating);
    List<Provider> list = s.collect(Collectors.toList());
    if (lat != null && lng != null) {
      list.forEach(p -> p.distanceKm = Math.round(km(lat, lng, p.latitude, p.longitude) * 10) / 10.0);
      if (radiusKm != null) list = list.stream().filter(p -> p.distanceKm <= radiusKm).collect(Collectors.toList());
    }
    Comparator<Provider> cmp = "rating".equals(sort) ? Comparator.comparingDouble((Provider p) -> -p.ratingAvg)
        : (lat != null && lng != null) ? Comparator.comparingDouble((Provider p) -> p.distanceKm) : Comparator.comparing((Provider p) -> p.name);
    list.sort(cmp);
    return list;
  }

  @GetMapping("/providers/{id}")
  public ResponseEntity<Provider> one(@PathVariable Long id){
    return providers.findById(id).filter(p -> p.verified).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
  }
  @GetMapping("/providers/{id}/reviews") public List<Review> reviewsOf(@PathVariable Long id){ return reviews.findByProviderIdOrderByCreatedAtDesc(id); }

  @PostMapping("/providers/{id}/reviews")
  public ResponseEntity<?> addReview(@PathVariable Long id, @RequestBody ReviewReq r, Authentication auth){
    if (r.rating() < 1 || r.rating() > 5) return ResponseEntity.badRequest().body(Map.of("error","Rating must be 1 to 5"));
    var prov = providers.findById(id); if (prov.isEmpty() || !prov.get().verified) return ResponseEntity.notFound().build();
    User u = users.findByEmail(auth.getName()).orElseThrow();
    if (prov.get().ownerId != null && prov.get().ownerId.equals(u.id)) return ResponseEntity.badRequest().body(Map.of("error","You cannot review your own profile"));
    if (reviews.existsByProviderIdAndUserId(id, u.id)) return ResponseEntity.status(409).body(Map.of("error","You have already reviewed this provider"));
    Review rv = new Review(); rv.providerId=id; rv.userId=u.id; rv.userName=u.name; rv.rating=r.rating(); rv.comment=r.comment();
    reviews.save(rv); rating.recalc(id);
    return ResponseEntity.ok(rv);
  }

  // ---- Provider's own profile ----
  @GetMapping("/my/provider")
  public ResponseEntity<?> mine(Authentication auth){
    User u = users.findByEmail(auth.getName()).orElseThrow();
    return providers.findByOwnerId(u.id).<ResponseEntity<?>>map(ResponseEntity::ok).orElse(ResponseEntity.noContent().build());
  }
  @PutMapping("/my/provider")
  public ResponseEntity<?> save(@RequestBody ProviderReq r, Authentication auth){
    User u = users.findByEmail(auth.getName()).orElseThrow();
    if (!"PROVIDER".equals(u.role)) return ResponseEntity.status(403).body(Map.of("error","Only provider accounts can create a profile"));
    if (r.name()==null || r.name().isBlank() || r.phone()==null || r.phone().isBlank() || r.latitude()==null || r.longitude()==null)
      return ResponseEntity.badRequest().body(Map.of("error","Name, phone and map location are required"));
    Provider p = providers.findByOwnerId(u.id).orElseGet(Provider::new);
    p.ownerId=u.id; p.name=r.name(); p.category=r.category()==null?"Other":r.category(); p.description=r.description();
    p.phone=r.phone(); p.whatsapp=r.whatsapp(); p.address=r.address(); p.area=r.area();
    p.latitude=r.latitude(); p.longitude=r.longitude(); p.serviceRadiusKm = r.serviceRadiusKm()==null?5:r.serviceRadiusKm();
    if (p.id == null) p.verified = false; // new profiles wait for admin verification
    return ResponseEntity.ok(providers.save(p));
  }

  static double km(double la1, double lo1, double la2, double lo2){
    double dLa = Math.toRadians(la2-la1), dLo = Math.toRadians(lo2-lo1);
    double a = Math.sin(dLa/2)*Math.sin(dLa/2) + Math.cos(Math.toRadians(la1))*Math.cos(Math.toRadians(la2))*Math.sin(dLo/2)*Math.sin(dLo/2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }
}
