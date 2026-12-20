package pk.umerkot.finder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public class Repos {
  public interface UserRepo extends JpaRepository<User,Long> { Optional<User> findByEmail(String e); }
  public interface ProviderRepo extends JpaRepository<Provider,Long> { List<Provider> findByVerifiedTrue(); Optional<Provider> findByOwnerId(Long id); }
  public interface ReviewRepo extends JpaRepository<Review,Long> { List<Review> findByProviderIdOrderByCreatedAtDesc(Long id); boolean existsByProviderIdAndUserId(Long p,Long u); }
}
