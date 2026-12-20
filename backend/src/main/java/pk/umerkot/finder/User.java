package pk.umerkot.finder;
import jakarta.persistence.*;
@Entity @Table(name="users")
public class User {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
  public String name;
  @Column(unique=true) public String email;
  @com.fasterxml.jackson.annotation.JsonIgnore public String password;
  public String phone;
  public String role; // USER, PROVIDER, ADMIN
}
