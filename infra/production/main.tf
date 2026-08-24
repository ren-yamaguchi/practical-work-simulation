module "vpc" {
  source     = "../modules/vpc"
  project    = var.project
  env        = "production"
  aws_region = var.aws_region
}

module "sg" {
  source             = "../modules/sg"
  project            = var.project
  env                = "production"
  vpc_id             = module.vpc.vpc_id
  allowed_http_cidrs = var.allowed_http_cidrs
}

module "ec2" {
  source         = "../modules/ec2"
  project        = var.project
  env            = "production"
  subnet_id      = module.vpc.public_subnet_id
  sg_id          = module.sg.sg_id
  ssh_public_key = var.ssh_public_key
}
