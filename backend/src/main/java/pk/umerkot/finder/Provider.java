package pk.umerkot.finder;
import jakarta.persistence.*;
@Entity
public class Provider {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
  public Long ownerId;
  public String name;
  public String category;
  @Column(length=2000) public String description;
  public String phone;
  public String whatsapp;
  public String address;
  public String area;
  public double latitude;
  public double longitude;
  public double serviceRadiusKm = 5;
  public boolean verified = false;
  public double ratingAvg = 0;
  public int ratingCount = 0;
  @Transient public Double distanceKm;
}
