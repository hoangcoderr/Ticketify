package com.ticketify.event.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class StaticResourceConfig implements WebMvcConfigurer {

    @Value("${file.upload.dir:uploads}")
    private String uploadDir;

    @Value("${file.upload.public-base:/uploads}")
    private String publicBase;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = resolveFileSystemLocation(uploadDir);
        String pattern = ensureStartsWithSlash(publicBase) + "/**";
        registry.addResourceHandler(pattern).addResourceLocations(location);
    }

    private String resolveFileSystemLocation(String dir) {
        Path path = Paths.get(dir).toAbsolutePath().normalize();
        return "file:" + path.toString() + "/";
    }

    private String ensureStartsWithSlash(String p) {
        if (!StringUtils.hasText(p)) return "/uploads";
        return p.startsWith("/") ? p : "/" + p;
    }
}

