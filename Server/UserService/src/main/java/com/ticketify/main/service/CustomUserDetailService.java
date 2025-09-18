package com.ticketify.main.service;

import com.ticketify.main.entity.UserEntity;
import com.ticketify.main.exception.UserNotFoundException;
import com.ticketify.main.repository.UserRepository;
import com.ticketify.main.sercurity.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.data.crossstore.ChangeSetPersister;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;



@Service
@RequiredArgsConstructor
public class CustomUserDetailService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not exists by username"));

       return new CustomUserDetails(user);
    }

    public UserDetails loadUserById(String id) throws UserNotFoundException {
        UserEntity user = userRepository.findById(id)
                .orElseThrow( () -> new UserNotFoundException("User not found with id : " + id));

        return new CustomUserDetails(user);
    }

}
