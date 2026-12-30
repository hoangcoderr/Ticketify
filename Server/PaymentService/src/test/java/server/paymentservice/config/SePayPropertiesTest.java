package server.paymentservice.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.core.io.support.ResourcePropertySource;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class SePayPropertiesTest {
    @Configuration(proxyBeanMethods = false)
    @EnableConfigurationProperties(SePayProperties.class)
    static class Config {}

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withUserConfiguration(Config.class)
            .withInitializer(context -> {
                var sources = context.getEnvironment().getPropertySources();
                sources.remove(StandardEnvironment.SYSTEM_ENVIRONMENT_PROPERTY_SOURCE_NAME);
                sources.remove(StandardEnvironment.SYSTEM_PROPERTIES_PROPERTY_SOURCE_NAME);
                try {
                    sources.addLast(new ResourcePropertySource("classpath:application.properties"));
                } catch (IOException e) {
                    throw new UncheckedIOException(e);
                }
            });

    @Test
    void rejectsMissingOrEmptyKey() {
        runner.run(context -> assertThat(context.getStartupFailure())
                .hasRootCauseMessage("Set SEPAY_WEBHOOK_KEY before starting PaymentService"));
        runner.withPropertyValues("SEPAY_WEBHOOK_KEY=").run(context -> assertThat(context.getStartupFailure())
                .hasRootCauseMessage("Set SEPAY_WEBHOOK_KEY before starting PaymentService"));
    }

    @Test
    void bindsProvidedKey() {
        String key = UUID.randomUUID().toString();
        runner.withPropertyValues("SEPAY_WEBHOOK_KEY=" + key).run(context -> {
            assertThat(context).hasSingleBean(SePayProperties.class);
            assertThat(context.getBean(SePayProperties.class).getWebhook().getApiKey()).isEqualTo(key);
        });
    }
}
