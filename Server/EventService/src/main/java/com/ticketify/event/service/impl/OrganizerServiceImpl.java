package com.ticketify.event.service.impl;

import com.ticketify.event.dto.request.OrganizerRequest;
import com.ticketify.event.dto.request.OrganizerUpdateRequest;
import com.ticketify.event.dto.response.OrganizerResponse;
import com.ticketify.event.dto.response.OrganizersListResponse;
import com.ticketify.event.dto.response.PaginationResponse;
import com.ticketify.event.entity.OrganizerEntity;
import com.ticketify.event.exception.OrganizerNotFoundException;
import com.ticketify.event.mapper.OrganizerMapper;
import com.ticketify.event.repository.OrganizerRepository;
import com.ticketify.event.service.OrganizerService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class OrganizerServiceImpl implements OrganizerService {
    
    private final OrganizerRepository organizerRepository;
    private final OrganizerMapper organizerMapper;

    @Override
    public OrganizerResponse create(OrganizerRequest request) {
        validateUniqueFields(
                request.getOrganizerName(),
                request.getContactEmail(),
                request.getBankAccountNumber(),
                null
        );

        OrganizerEntity entity = organizerMapper.toEntity(request);
        
        // Generate ORGA### ID
        String lastId = organizerRepository.findLastOrganizerId();
        int next = 1;
        if (lastId != null && lastId.startsWith("ORGA")) {
            try {
                String num = lastId.substring(4);
                next = Integer.parseInt(num) + 1;
            } catch (NumberFormatException ex) {
                // ignore and default to 1
            }
        }
        String id = String.format("ORGA%03d", next);
        entity.setId(id);
        
        OrganizerEntity saved = organizerRepository.save(entity);
        return organizerMapper.toResponse(saved);
    }

    @Override
    public OrganizerResponse update(String id, OrganizerUpdateRequest request) {
        OrganizerEntity existing = organizerRepository.findById(id)
                .orElseThrow(() -> new OrganizerNotFoundException(id));

        validateUniqueFields(
                request.getOrganizerName(),
                request.getContactEmail(),
                request.getBankAccountNumber(),
                id
        );
        
        if (request.getUserId() != null) existing.setUserId(request.getUserId());
        if (request.getOrganizerName() != null) existing.setOrganizerName(request.getOrganizerName());
        if (request.getOrganizerDescription() != null) existing.setOrganizerDescription(request.getOrganizerDescription());
        if (request.getContactEmail() != null) existing.setContactEmail(request.getContactEmail());
        if (request.getContactPhone() != null) existing.setContactPhone(request.getContactPhone());
        if (request.getBankAccountHolder() != null) existing.setBankAccountHolder(request.getBankAccountHolder());
        if (request.getBankAccountNumber() != null) existing.setBankAccountNumber(request.getBankAccountNumber());
        if (request.getBankName() != null) existing.setBankName(request.getBankName());
        if (request.getBankBranch() != null) existing.setBankBranch(request.getBankBranch());
        
        OrganizerEntity saved = organizerRepository.save(existing);
        return organizerMapper.toResponse(saved);
    }

    @Override
    public OrganizerResponse getById(String id) {
        return organizerRepository.findById(id)
                .map(organizerMapper::toResponse)
                .orElseThrow(() -> new OrganizerNotFoundException(id));
    }

    @Override
    public OrganizersListResponse list(String userId, Integer page, Integer limit) {
        // Default pagination values
        int pageNumber = page != null ? Math.max(0, page - 1) : 0; // Convert to 0-based
        int pageSize = limit != null ? Math.max(1, Math.min(limit, 100)) : 10; // Max 100 items per page
        
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        Page<OrganizerEntity> organizerPage = organizerRepository.findByUserIdFilter(userId, pageable);
        
        List<OrganizerResponse> organizers = organizerPage.getContent()
                .stream()
                .map(organizerMapper::toResponse)
                .collect(Collectors.toList());
        
        PaginationResponse pagination = new PaginationResponse(
                organizerPage.getNumber() + 1, // Convert back to 1-based
                organizerPage.getTotalPages(),
                organizerPage.getTotalElements()
        );
        
        OrganizersListResponse response = new OrganizersListResponse();
        response.setOrganizers(organizers);
        response.setPagination(pagination);
        
        return response;
    }

    @Override
    public List<OrganizerResponse> getByUserId(String userId) {
        return organizerRepository.findByUserId(userId)
                .stream()
                .map(organizerMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void delete(String id) {
        // Check if exists first
        organizerRepository.findById(id)
                .orElseThrow(() -> new OrganizerNotFoundException(id));
        organizerRepository.deleteById(id);
    }

    private void validateUniqueFields(String organizerName, String contactEmail, String bankAccountNumber, String excludeId) {
        if (StringUtils.hasText(organizerName)) {
            boolean exists = excludeId == null
                    ? organizerRepository.existsByOrganizerNameIgnoreCase(organizerName.trim())
                    : organizerRepository.existsByOrganizerNameIgnoreCaseAndIdNot(organizerName.trim(), excludeId);
            if (exists) {
                throw new IllegalArgumentException("Tên đơn vị tổ chức đã được đăng ký.");
            }
        }

        if (StringUtils.hasText(contactEmail)) {
            boolean exists = excludeId == null
                    ? organizerRepository.existsByContactEmailIgnoreCase(contactEmail.trim())
                    : organizerRepository.existsByContactEmailIgnoreCaseAndIdNot(contactEmail.trim(), excludeId);
            if (exists) {
                throw new IllegalArgumentException("Email liên hệ đã được sử dụng bởi đơn vị tổ chức khác.");
            }
        }

        if (StringUtils.hasText(bankAccountNumber)) {
            boolean exists = excludeId == null
                    ? organizerRepository.existsByBankAccountNumber(bankAccountNumber.trim())
                    : organizerRepository.existsByBankAccountNumberAndIdNot(bankAccountNumber.trim(), excludeId);
            if (exists) {
                throw new IllegalArgumentException("Số tài khoản ngân hàng đã thuộc về một đơn vị tổ chức khác.");
            }
        }
    }
}
