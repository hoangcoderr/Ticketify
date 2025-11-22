package spring.orderservice.config;

import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Configuration
public class MapperConfig {
    
    @Value("${TIME_ZONE:Asia/Ho_Chi_Minh}")
    private String timeZone;

    @Bean
    public ModelMapper modelMapper() {
        ModelMapper modelMapper = new ModelMapper();
        modelMapper.getConfiguration()
                .setMatchingStrategy(MatchingStrategies.STRICT)
                .setSkipNullEnabled(true);

        ZoneId zoneId = ZoneId.of(timeZone);
        
        // Converter: LocalDateTime (Entity) -> Instant (DTO)
        // LocalDateTime trong DB được coi là ở timezone VN, convert sang Instant (UTC) để trả về API
        modelMapper.addConverter(ctx -> {
            LocalDateTime source = ctx.getSource();
            if (source == null) return null;
            // Convert từ LocalDateTime (VN timezone) sang Instant (UTC)
            return source.atZone(zoneId).toInstant();
        }, LocalDateTime.class, Instant.class);

        // Converter: Instant (DTO) -> LocalDateTime (Entity)
        // Instant từ API (UTC) convert sang LocalDateTime ở timezone VN để lưu DB
        modelMapper.addConverter(ctx -> {
            Instant source = ctx.getSource();
            if (source == null) return null;
            // Convert từ Instant (UTC) sang LocalDateTime (VN timezone)
            return LocalDateTime.ofInstant(source, zoneId);
        }, Instant.class, LocalDateTime.class);

        return modelMapper;
    }
}
