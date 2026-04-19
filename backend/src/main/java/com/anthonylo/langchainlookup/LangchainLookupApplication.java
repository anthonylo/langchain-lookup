package com.anthonylo.langchainlookup;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class LangchainLookupApplication {

    public static void main(String[] args) {
        SpringApplication.run(LangchainLookupApplication.class, args);
    }
}
