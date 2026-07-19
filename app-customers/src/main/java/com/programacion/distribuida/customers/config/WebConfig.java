package com.programacion.distribuida.customers.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// 5.7 del enunciado: CORS abierto a cualquier origen. El host:puerto por el que se accede
// a app-web varía según la máquina (NodePort de minikube, Route auto-generada de OpenShift),
// así que restringir a un origen fijo rompe las pruebas desde otros equipos. Para un
// proyecto de curso sin datos sensibles, allowedOriginPatterns("*") es aceptable.
@Configuration
public class WebConfig {

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOriginPatterns("*")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD")
                        .allowedHeaders("*");
            }
        };
    }
}
