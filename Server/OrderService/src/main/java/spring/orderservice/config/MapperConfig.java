package spring.orderservice.config;

import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Configuration
public class MapperConfig {
    @Bean
    public ModelMapper modelMapper() {
        ModelMapper modelMapper = new ModelMapper();
        modelMapper.getConfiguration()
                .setMatchingStrategy(MatchingStrategies.STRICT)
                .setSkipNullEnabled(true);

        // Converter: LocalDateTime (Entity) -> Instant (DTO)
        modelMapper.addConverter(ctx -> {
            LocalDateTime source = ctx.getSource();
            return source != null ? source.toInstant(ZoneOffset.UTC) : null;
        }, LocalDateTime.class, Instant.class);

        // Converter: Instant (DTO) -> LocalDateTime (Entity)
        modelMapper.addConverter(ctx -> {
            Instant source = ctx.getSource();
            return source != null ? LocalDateTime.ofInstant(source, ZoneOffset.UTC) : null;
        }, Instant.class, LocalDateTime.class);

        return modelMapper;
    }
}
