package pk.umerkot.finder;
import org.springframework.stereotype.Service;
@Service
public class RatingService {
  private final Repos.ReviewRepo reviews; private final Repos.ProviderRepo providers;
  public RatingService(Repos.ReviewRepo r, Repos.ProviderRepo p){ reviews=r; providers=p; }
  public void recalc(Long providerId){
    providers.findById(providerId).ifPresent(p -> {
      var list = reviews.findByProviderIdOrderByCreatedAtDesc(providerId);
      p.ratingCount = list.size();
      p.ratingAvg = list.isEmpty() ? 0 : Math.round(list.stream().mapToInt(r -> r.rating).average().orElse(0) * 10) / 10.0;
      providers.save(p);
    });
  }
}
