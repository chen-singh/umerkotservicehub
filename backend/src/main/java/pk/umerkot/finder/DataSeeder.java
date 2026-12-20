package pk.umerkot.finder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {
	
  @Value("${app.admin.email}") String adminEmail;
  @Value("${app.admin.password}") String adminPass;
  private final Repos.UserRepo users; private final Repos.ProviderRepo providers; private final PasswordEncoder enc;
  
  DataSeeder(Repos.UserRepo u, Repos.ProviderRepo p, PasswordEncoder e){ users=u; providers=p; enc=e; }
  
  @Override public void run(String... args){
    if (users.findByEmail(adminEmail).isEmpty()) {
      User a = new User(); a.name="Admin"; a.email=adminEmail; a.password=enc.encode(adminPass); a.role="ADMIN"; users.save(a);
    }
    if (providers.count() == 0) {
      Object[][] d = {
        {"Ali Electric Works","Electrician","House wiring, fan and switchboard repair, 24/7 emergency calls.","03001234501","Main Bazar","Umerkot",25.3614,69.7362},
        {"Sindh Plumbing Services","Plumber","Leakage repair, bathroom fittings and water tank cleaning.","03001234502","Hospital Road","Umerkot",25.3560,69.7440},
        {"Miss Sana Home Tuition","Tutor","Matric and Intermediate maths and science, home or online.","03001234503","Colony Area","Umerkot",25.3680,69.7290},
        {"Glow Beauty Studio","Beautician","Bridal makeup, facials and hair styling for women.","03001234504","Station Road","Umerkot",25.3590,69.7385},
        {"CoolTech AC and Fridge Repair","AC Repair","AC installation, gas filling, refrigerator repair.","03001234505","Jamshoro Road","Umerkot",25.3500,69.7500},
        {"Kunri Mobile Repair","Technician","Phone screen and battery replacement, laptop servicing.","03001234506","Kunri Chowk","Kunri",25.1260,69.5670}
      };
      
      for (Object[] r : d) {
        Provider p = new Provider(); p.name=(String)r[0]; p.category=(String)r[1]; p.description=(String)r[2]; p.phone=(String)r[3]; p.whatsapp=(String)r[3];
        p.address=(String)r[4]; p.area=(String)r[5]; p.latitude=(Double)r[6]; p.longitude=(Double)r[7]; p.verified=true; providers.save(p);
      }
    }
  }
}
