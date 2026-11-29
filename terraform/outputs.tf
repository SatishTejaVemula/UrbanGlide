output "public_ip" {
  description = "Elastic Public IP of the UrbanGlide EC2 instance"
  value       = aws_eip.app.public_ip
}

output "deployment_url" {
  description = "Live accessible deployment URL for UrbanGlide"
  value       = "http://${aws_eip.app.public_ip}"
}

output "ssh_private_key_path" {
  description = "Path to the generated SSH private key"
  value       = abspath(local_sensitive_file.ssh_private_key.filename)
}

output "ssh_command" {
  description = "SSH command to connect to the EC2 instance"
  value       = "ssh -i ${abspath(local_sensitive_file.ssh_private_key.filename)} ubuntu@${aws_eip.app.public_ip}"
}
