package com.ticketify.notification.entity;

import com.ticketify.notification.constant.Priority;
import com.ticketify.notification.constant.TemplateType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Lob;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.math.BigDecimal;

@Entity
@Table(name = "email_templates")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailTemplate {

    @Id
    private String id;

    @Column(name = "template_code", nullable = false, unique = true, length = 100)
    private String templateCode;

    @Column(name = "template_name", nullable = false)
    private String templateName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "template_type", nullable = false)
    private TemplateType templateType;

    @Column(name = "category", length = 50)
    private String category;

    @Lob
    @Column(name = "tags", columnDefinition = "LONGTEXT")
    private String tags; // JSON string

    @Enumerated(EnumType.STRING)
    @Column(name = "priority")
    private Priority priority = Priority.MEDIUM;

    @Column(name = "language_code", length = 10)
    private String languageCode = "vi";

    @Column(name = "subject_template", nullable = false, length = 500)
    private String subjectTemplate;

    @Column(name = "preheader_text")
    private String preheaderText;

    @Column(name = "html_template", nullable = false, columnDefinition = "TEXT")
    private String htmlTemplate;

    @Column(name = "text_template", columnDefinition = "TEXT")
    private String textTemplate;

    @Column(name = "layout_type", length = 50)
    private String layoutType = "standard";

    @Column(name = "css_styles", columnDefinition = "TEXT")
    private String cssStyles;

    @Column(name = "header_html", columnDefinition = "TEXT")
    private String headerHtml;

    @Column(name = "footer_html", columnDefinition = "TEXT")
    private String footerHtml;

    @Lob
    @Column(name = "required_variables", columnDefinition = "LONGTEXT")
    private String requiredVariables; // JSON string

    @Lob
    @Column(name = "optional_variables", columnDefinition = "LONGTEXT")
    private String optionalVariables; // JSON string

    @Lob
    @Column(name = "variable_validation_rules", columnDefinition = "LONGTEXT")
    private String variableValidationRules; // JSON string

    @Lob
    @Column(name = "sample_data", columnDefinition = "LONGTEXT")
    private String sampleData; // JSON string

    @Column(name = "supports_attachments")
    private Boolean supportsAttachments = false;

    @Lob
    @Column(name = "attachment_types", columnDefinition = "LONGTEXT")
    private String attachmentTypes; // JSON string

    @Column(name = "max_attachment_size_mb")
    private Integer maxAttachmentSizeMb = 10;

    @Column(name = "version", length = 20)
    private String version = "1.0.0";

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "is_default")
    private Boolean isDefault = false;

    @Column(name = "is_archived")
    private Boolean isArchived = false;

    @Column(name = "is_test_variant")
    private Boolean isTestVariant = false;

    @Column(name = "parent_template_id")
    private String parentTemplateId;

    @Column(name = "variant_name", length = 100)
    private String variantName;

    @Column(name = "usage_count")
    private Integer usageCount = 0;

    @Column(name = "last_used_at")
    private LocalDateTime lastUsedAt;

    @Column(name = "avg_open_rate", precision = 5, scale = 2)
    private BigDecimal avgOpenRate = BigDecimal.ZERO;

    @Column(name = "avg_click_rate", precision = 5, scale = 2)
    private BigDecimal avgClickRate = BigDecimal.ZERO;

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "updated_by")
    private String updatedBy;

    @Column(name = "approved_by")
    private String approvedBy;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
